"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { requireStaff } from "@/lib/auth";
import { parseCsv } from "@/lib/csv";

export type AdminResult = { ok: boolean; message?: string } | null;
const ok = (message = "Saved.") => ({ ok: true, message });
const fail = (e: { message: string } | null | undefined, fallback = "Something went wrong.") => ({ ok: false, message: e?.message ?? fallback });

// ---- Investors & institutions ----------------------------------------------
export async function setInvestorStatus(userId: string, status: string, note: string) {
  await requireStaff("investors.manage");
  const { error } = await (await createClient()).rpc("admin_set_investor_status", { _user_id: userId, _status: status, _note: note || null });
  revalidatePath("/admin/investors");
  return error ? fail(error) : ok("Investor updated.");
}

export async function setInstitutionStatus(id: string, status: string, note: string) {
  await requireStaff("institutions.manage");
  const { error } = await (await createClient()).rpc("admin_set_institution_status", { _institution_id: id, _status: status, _note: note || null });
  revalidatePath("/admin/institutions");
  return error ? fail(error) : ok("Institution updated.");
}

const TYPES = ["government_school", "private_school", "government_college", "private_college", "university", "engineering_college", "polytechnic", "iti", "research_institution"];

export type ImportPreview = { ok: boolean; message?: string; rows?: { line: number; name: string; state: string; type: string; district: string; website: string; issue?: string; duplicateOf?: string }[]; batchId?: string };

/** Bulk directory import: validate, detect duplicates, preview; commit inserts only valid non-duplicates. No auto-approval. */
export async function importInstitutions(_prev: ImportPreview | null, fd: FormData): Promise<ImportPreview> {
  const v = await requireStaff("institutions.manage");
  const file = fd.get("file");
  if (!(file instanceof File) || file.size === 0) return { ok: false, message: "Choose a CSV file." };
  if (file.size > 2_000_000) return { ok: false, message: "File is too large (2 MB max)." };
  const rows = parseCsv(await file.text());
  const [header, ...body] = rows;
  const idx = (k: string) => header?.findIndex((h) => h.trim().toLowerCase() === k) ?? -1;
  const [iName, iState, iType, iDistrict, iWebsite] = ["name", "state", "type", "district", "website"].map(idx);
  if (iName < 0 || iState < 0 || iType < 0) return { ok: false, message: "The first row must include the columns name, state, type (and optionally district, website)." };
  const supabase = await createClient();
  const { data: existing } = await supabase.from("institutions").select("id, name, district, website");
  const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
  const seen = new Map<string, string>();
  (existing ?? []).forEach((e) => seen.set(norm(e.name) + "|" + norm(e.district ?? ""), e.name));
  const preview = body.slice(0, 2000).map((r, i) => {
    const row = { line: i + 2, name: (r[iName] ?? "").trim(), state: (r[iState] ?? "").trim(), type: (r[iType] ?? "").trim().toLowerCase().replace(/\s+/g, "_"), district: iDistrict >= 0 ? (r[iDistrict] ?? "").trim() : "", website: iWebsite >= 0 ? (r[iWebsite] ?? "").trim() : "" } as NonNullable<ImportPreview["rows"]>[number];
    if (row.name.length < 3) row.issue = "Name missing";
    else if (!["Andhra Pradesh", "Telangana"].includes(row.state)) row.issue = "State must be Andhra Pradesh or Telangana";
    else if (!TYPES.includes(row.type)) row.issue = `Unknown type "${row.type}"`;
    const key = norm(row.name) + "|" + norm(row.district);
    if (!row.issue && seen.has(key)) row.duplicateOf = seen.get(key);
    if (!row.issue && !row.duplicateOf) seen.set(key, row.name);
    return row;
  });
  if (fd.get("intent") !== "commit") return { ok: true, rows: preview };
  const good = preview.filter((r) => !r.issue && !r.duplicateOf);
  const { data: batch } = await supabase.from("institution_import_batches").insert({
    file_name: file.name.slice(0, 200), imported_by: v.id, total_rows: preview.length, inserted_rows: good.length,
    duplicate_rows: preview.filter((r) => r.duplicateOf).length, error_rows: preview.filter((r) => r.issue).length,
    error_report: preview.filter((r) => r.issue || r.duplicateOf).map((r) => ({ line: r.line, issue: r.issue ?? `Duplicate of ${r.duplicateOf}` })),
  }).select("id").single();
  if (good.length) {
    const { error } = await supabase.from("institutions").insert(good.map((r) => ({ name: r.name, state: r.state, institution_type: r.type, district: r.district || null, website: r.website || null, source: "directory", in_target_list: true, import_batch_id: batch?.id })));
    if (error) return { ok: false, message: error.message };
  }
  revalidatePath("/admin/institutions");
  return { ok: true, message: `Imported ${good.length} institutions. ${preview.length - good.length} rows skipped (see report).`, rows: preview, batchId: batch?.id };
}

export async function toggleInstitutionActive(id: string, active: boolean) {
  await requireStaff("institutions.manage");
  await (await createClient()).rpc("admin_set_institution_active", { _institution_id: id, _active: active });
  revalidatePath("/admin/institutions");
}

// ---- Events ------------------------------------------------------------------
const eventSchema = z.object({
  name: z.string().trim().min(3).max(160),
  slug: z.string().trim().regex(/^[a-z0-9-]{3,80}$/, "Use lowercase letters, numbers and hyphens"),
  event_type: z.string(), summary: z.string().trim().max(400).optional().default(""), description: z.string().trim().max(6000).optional().default(""),
  theme: z.string().trim().max(160).optional().default(""), starts_at: z.string().optional().default(""), ends_at: z.string().optional().default(""),
  venue_name: z.string().trim().max(160).optional().default(""), venue_address: z.string().trim().max(300).optional().default(""),
  registration_opens_at: z.string().optional().default(""), registration_closes_at: z.string().optional().default(""),
  capacity: z.string().optional().default(""), fee_rupees: z.string().optional().default("0"),
  status: z.enum(["draft", "published", "registration_open", "full", "completed", "cancelled"]),
  contact_email: z.string().trim().max(160).optional().default(""), agenda: z.string().optional().default(""),
});

function toIso(local: string) { return local ? new Date(`${local}:00+05:30`).toISOString() : null; }

export async function saveEvent(id: string | null, _prev: AdminResult, fd: FormData): Promise<AdminResult> {
  const v = await requireStaff("events.manage");
  const p = eventSchema.safeParse(Object.fromEntries(fd));
  if (!p.success) return { ok: false, message: `${p.error.issues[0].path.join(".")}: ${p.error.issues[0].message}` };
  const d = p.data;
  const row = {
    name: d.name, slug: d.slug, event_type: d.event_type, is_ygic: d.event_type === "ygic_flagship", summary: d.summary || null, description: d.description || null,
    theme: d.theme || null, starts_at: toIso(d.starts_at), ends_at: toIso(d.ends_at), venue_name: d.venue_name || null, venue_address: d.venue_address || null,
    registration_opens_at: toIso(d.registration_opens_at), registration_closes_at: toIso(d.registration_closes_at),
    capacity: d.capacity ? Number(d.capacity) : null, fee_paise: Math.round(Number(d.fee_rupees || 0) * 100), status: d.status,
    eligible_audiences: fd.getAll("eligible_audiences").map(String), contact_email: d.contact_email || null,
    agenda: d.agenda.split("\n").map((l) => l.trim()).filter(Boolean).map((l) => { const [time, ...t] = l.split("|"); return t.length ? { time: time.trim(), title: t.join("|").trim() } : { title: l }; }),
  };
  const supabase = await createClient();
  const res = id ? await supabase.from("events").update(row).eq("id", id).select("id").single() : await supabase.from("events").insert({ ...row, created_by: v.id }).select("id").single();
  if (res.error) return fail(res.error);
  revalidatePath("/admin/events"); revalidatePath("/events"); revalidatePath("/");
  if (!id) redirect(`/admin/events/${res.data.id}`);
  return ok("Event saved.");
}

export async function checkInTicket(_prev: AdminResult, fd: FormData): Promise<AdminResult> {
  await requireStaff("events.manage");
  const code = String(fd.get("ticket") ?? "").replace(/^TII-(TICKET|PASS):/i, "").trim();
  const { data, error } = await (await createClient()).rpc("check_in_ticket", { _ticket_code: code });
  if (error) return fail(error);
  if (!data?.length) return { ok: false, message: "No valid registration for that ticket, or no booking today for that ID pass." };
  revalidatePath("/admin/events");
  return ok(`Checked in: ${data[0].attendee} · ${data[0].event_name}`);
}

export async function setRegistrationStatus(regId: string, eventId: string, status: string) {
  await requireStaff("events.manage");
  await (await createClient()).rpc("admin_set_registration_status", { _registration_id: regId, _status: status });
  revalidatePath(`/admin/events/${eventId}`);
}

export async function issueParticipationCertificates(eventId: string) {
  const v = await requireStaff("events.manage");
  const supabase = await createClient();
  const { data: ev } = await supabase.from("events").select("name").eq("id", eventId).single();
  const { data: regs } = await supabase.from("event_registrations").select("user_id").eq("event_id", eventId).in("status", ["checked_in", "attended", "follow_up"]);
  const { data: existing } = await supabase.from("certificates").select("recipient_id").eq("event_id", eventId).eq("certificate_type", "event_participation");
  const have = new Set((existing ?? []).map((e) => e.recipient_id));
  const rows = (regs ?? []).filter((r) => !have.has(r.user_id)).map((r) => ({ recipient_id: r.user_id, certificate_type: "event_participation", title: `Participation: ${ev?.name}`, event_id: eventId, issued_by: v.id }));
  if (rows.length) await supabase.from("certificates").insert(rows);
  revalidatePath(`/admin/events/${eventId}`);
  return ok(`${rows.length} certificates issued to checked-in attendees.`);
}

// ---- Projects & evaluation -----------------------------------------------------
export async function setProjectStatus(projectId: string, _prev: AdminResult, fd: FormData): Promise<AdminResult> {
  await requireStaff("projects.manage");
  const { error } = await (await createClient()).rpc("admin_set_project_status", { _project_id: projectId, _status: String(fd.get("status")), _note: String(fd.get("note") ?? "") || null });
  revalidatePath(`/admin/projects/${projectId}`);
  return error ? fail(error) : ok("Status updated and the innovator notified.");
}

export async function assignJudge(projectId: string, _prev: AdminResult, fd: FormData): Promise<AdminResult> {
  const v = await requireStaff("evaluation.manage");
  const supabase = await createClient();
  const { error } = await supabase.from("reviewer_assignments").insert({ project_id: projectId, reviewer_id: String(fd.get("reviewer_id")), rubric_id: String(fd.get("rubric_id")), assigned_by: v.id });
  revalidatePath(`/admin/projects/${projectId}`);
  return error ? fail(error, error.code === "23505" ? "Already assigned." : undefined) : ok("Judge assigned.");
}

export async function recordDecision(projectId: string, _prev: AdminResult, fd: FormData): Promise<AdminResult> {
  await requireStaff("evaluation.manage");
  const { error } = await (await createClient()).rpc("admin_record_decision", {
    _project_id: projectId, _decision: String(fd.get("decision")), _feedback: String(fd.get("feedback") ?? "") || null,
    _release: fd.get("release") === "on", _recommend: fd.get("recommend") === "on", _reason: String(fd.get("reason") ?? "") || null,
  });
  revalidatePath(`/admin/projects/${projectId}`);
  return error ? fail(error) : ok("Decision recorded.");
}

// ---- Programme -------------------------------------------------------------------
export async function approveApplication(appId: string, _prev: AdminResult, fd: FormData): Promise<AdminResult> {
  await requireStaff("programme.manage");
  const { error } = await (await createClient()).rpc("admin_approve_application", { _application_id: appId, _batch_id: String(fd.get("batch_id") ?? "") || null, _funding: String(fd.get("funding") ?? "payment"), _note: String(fd.get("note") ?? "") || null });
  revalidatePath("/admin/programme");
  return error ? fail(error) : ok("Approved. The participant has been notified.");
}

export async function rejectApplication(appId: string, note: string) {
  await requireStaff("programme.manage");
  const { error } = await (await createClient()).rpc("admin_reject_application", { _application_id: appId, _note: note || null });
  revalidatePath("/admin/programme");
  return error ? fail(error) : ok("Application closed.");
}

export async function updateMilestone(id: string, status: string, note: string) {
  await requireStaff("programme.manage");
  await (await createClient()).from("programme_milestones").update({ status, note: note || null, updated_at: new Date().toISOString() }).eq("id", id);
  revalidatePath("/admin/programme");
}

export async function setPaymentsEnabled(packageId: string, enabled: boolean) {
  await requireStaff("programme.manage");
  await (await createClient()).from("programme_packages").update({ payments_enabled: enabled }).eq("id", packageId);
  revalidatePath("/admin/programme");
}

export async function updateParticipationFee(audience: string, _prev: AdminResult, fd: FormData): Promise<AdminResult> {
  await requireStaff("programme.manage");
  const rupees = Number(fd.get("amount_rupees"));
  if (!Number.isInteger(rupees) || rupees < 1 || rupees > 1_000_000) return { ok: false, message: "Enter the amount in whole rupees." };
  const { error } = await (await createClient()).from("participation_fees").update({ amount_paise: rupees * 100, payments_enabled: fd.get("payments_enabled") === "on", updated_at: new Date().toISOString() }).eq("audience", audience);
  revalidatePath("/admin/programme");
  return error ? fail(error) : ok("Fee saved.");
}

export async function createBatch(packageId: string, _prev: AdminResult, fd: FormData): Promise<AdminResult> {
  await requireStaff("programme.manage");
  const name = String(fd.get("name") ?? "").trim();
  if (name.length < 2) return { ok: false, message: "Give the batch a name." };
  const { error } = await (await createClient()).from("programme_batches").insert({ package_id: packageId, name, starts_on: String(fd.get("starts_on") ?? "") || null, capacity: Number(fd.get("capacity") || 0) || null, coordinator_name: String(fd.get("coordinator_name") ?? "") || null, coordinator_email: String(fd.get("coordinator_email") ?? "") || null, status: "open" });
  revalidatePath("/admin/programme");
  return error ? fail(error) : ok("Batch created.");
}

// ---- Content, media, targets, users, support -----------------------------------
export async function updateTarget(key: string, _prev: AdminResult, fd: FormData): Promise<AdminResult> {
  await requireStaff("content.manage");
  const actual = String(fd.get("actual_value") ?? "");
  const { error } = await (await createClient()).from("impact_targets").update({ target_value: Number(fd.get("target_value")), actual_value: actual === "" ? null : Number(actual), actual_verified: fd.get("actual_verified") === "on", updated_at: new Date().toISOString() }).eq("key", key);
  revalidatePath("/admin"); revalidatePath("/");
  return error ? fail(error) : ok();
}

export async function addMedia(_prev: AdminResult, fd: FormData): Promise<AdminResult> {
  const v = await requireStaff("media.manage");
  const supabase = await createClient();
  let url = String(fd.get("url") ?? "").trim();
  const file = fd.get("file");
  if (file instanceof File && file.size > 0) {
    if (file.size > 50 * 1024 * 1024) return { ok: false, message: "Files must be under 50 MB." };
    if (!["image/png", "image/jpeg", "image/webp", "video/mp4", "application/pdf"].includes(file.type)) return { ok: false, message: "Use PNG, JPG, WebP, MP4 or PDF." };
    const path = `${new Date().getFullYear()}/${crypto.randomUUID()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(-80)}`;
    const up = await supabase.storage.from("media-library").upload(path, file, { contentType: file.type });
    if (up.error) return fail(up.error);
    url = supabase.storage.from("media-library").getPublicUrl(path).data.publicUrl;
  }
  if (!/^https?:\/\//.test(url)) return { ok: false, message: "Upload a file or give a link." };
  const title = String(fd.get("title") ?? "").trim(); const alt = String(fd.get("alt_text") ?? "").trim();
  if (!title || !alt) return { ok: false, message: "Title and alt text are required." };
  const { error } = await supabase.from("media_assets").insert({
    title, alt_text: alt, caption: String(fd.get("caption") ?? "") || null, collection: String(fd.get("collection")), media_type: String(fd.get("media_type")),
    url, location: String(fd.get("location") ?? "") || null, taken_on: String(fd.get("taken_on") ?? "") || null, owner_credit: String(fd.get("owner_credit") ?? "") || null,
    usage_permission: String(fd.get("usage_permission") ?? "pending"), consent_note: String(fd.get("consent_note") ?? "") || null, is_public: false, created_by: v.id,
  });
  revalidatePath("/admin/media");
  return error ? fail(error) : ok("Added. Publish it when consent and rights are confirmed.");
}

export async function setMediaPublic(id: string, value: boolean) {
  await requireStaff("media.manage");
  const supabase = await createClient();
  await supabase.from("media_assets").update(value ? { is_public: true, usage_permission: "granted" } : { is_public: false }).eq("id", id);
  revalidatePath("/admin/media"); revalidatePath("/media");
}

export async function grantRole(_prev: AdminResult, fd: FormData): Promise<AdminResult> {
  await requireStaff("roles.manage");
  const { error } = await (await createClient()).rpc("admin_grant_role", { _email: String(fd.get("email") ?? "").trim(), _role: String(fd.get("role")) });
  revalidatePath("/admin/users");
  return error ? fail(error) : ok("Role granted.");
}

export async function revokeRole(userId: string, role: string) {
  await requireStaff("roles.manage");
  const { error } = await (await createClient()).rpc("admin_revoke_role", { _user_id: userId, _role: role });
  revalidatePath("/admin/users");
  return error ? fail(error) : ok("Role removed.");
}

export async function setTicketStatus(id: string, status: string) {
  await requireStaff("support.manage");
  await (await createClient()).from("support_tickets").update({ status }).eq("id", id);
  revalidatePath("/admin/support");
}

export async function requestRefund(paymentId: string, _prev: AdminResult, fd: FormData): Promise<AdminResult> {
  const v = await requireStaff("payments.manage");
  const amount = Math.round(Number(fd.get("amount_rupees") ?? 0) * 100);
  const reason = String(fd.get("reason") ?? "").trim();
  if (!amount || reason.length < 5) return { ok: false, message: "Enter an amount and a reason." };
  const { error } = await (await createClient()).from("refunds").insert({ payment_id: paymentId, amount_paise: amount, reason, requested_by: v.id });
  revalidatePath("/admin/payments");
  return error ? fail(error) : ok("Refund request recorded. A second finance approver processes it in Razorpay.");
}

const announcementSchema = z.object({
  enabled: z.boolean(),
  delay_seconds: z.coerce.number().int().min(1).max(60),
  eyebrow: z.string().trim().min(2).max(80),
  title: z.string().trim().min(10).max(160),
  body: z.string().trim().min(10).max(500),
  highlights: z.array(z.string().trim().min(3).max(140)).min(1).max(6),
  cta_label: z.string().trim().min(2).max(40),
  cta_audience: z.enum(["institution", "investor", "individual"]),
});

export async function saveAnnouncement(_prev: AdminResult, fd: FormData): Promise<AdminResult> {
  await requireStaff("content.manage");
  const parsed = announcementSchema.safeParse({
    enabled: fd.get("enabled") === "on",
    delay_seconds: fd.get("delay_seconds"),
    eyebrow: fd.get("eyebrow"), title: fd.get("title"), body: fd.get("body"),
    highlights: String(fd.get("highlights") ?? "").split("\n").map((l) => l.trim()).filter(Boolean),
    cta_label: fd.get("cta_label"), cta_audience: fd.get("cta_audience"),
  });
  if (!parsed.success) return { ok: false, message: parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join(" · ") };
  const { error } = await (await createClient()).from("site_settings")
    .upsert({ key: "announcement", value: parsed.data, updated_at: new Date().toISOString() });
  revalidatePath("/");
  return error ? fail(error) : ok("Homepage card saved.");
}
