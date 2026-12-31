"use server";

import crypto from "node:crypto";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { requireRole, requireViewer } from "@/lib/auth";
import { hasAccess } from "@/lib/access";
import { parseCsv } from "@/lib/csv";
import { flushEmailSoon } from "@/lib/email/flush";
import { rateLimit } from "@/lib/rate-limit";
import { parseStudentRow } from "@/lib/validation/enrolment";

export type EnrolResult = { ok: boolean; message: string; problems: string[] } | null;
const MAX_ROWS = 100;

/** Creates an account and ID pass for each student line, then emails them how to set a password. */
export async function enrolStudents(_prev: EnrolResult, fd: FormData): Promise<EnrolResult> {
  const officer = await requireRole("institution", "/dashboard/institution/enrol");
  if (!(await hasAccess())) return { ok: false, message: "Pay the registration fee first.", problems: [] };
  if (!rateLimit(`enrol:${officer.id}`, 30, 10 * 60 * 1000).ok) return { ok: false, message: "Too many uploads. Please wait a few minutes.", problems: [] };
  if (fd.get("permission") !== "on") return { ok: false, message: "Confirm that you have permission to add these students.", problems: [] };

  const rows = parseCsv(String(fd.get("students") ?? "")).filter((r) => !/^\s*(full )?name\s*$/i.test(r[0] ?? ""));
  if (!rows.length) return { ok: false, message: "Add at least one student.", problems: [] };
  if (rows.length > MAX_ROWS) return { ok: false, message: `Add up to ${MAX_ROWS} students at a time.`, problems: [] };

  const admin = createAdminClient();
  const problems: string[] = [];
  let added = 0;
  for (const [i, row] of rows.entries()) {
    const label = `Line ${i + 1} (${row[0]?.trim() || "no name"})`;
    const parsed = parseStudentRow(row);
    if (!parsed.ok) { problems.push(`${label}: ${parsed.error}`); continue; }
    const student = parsed.student;
    const { data: known } = await admin.from("profiles").select("id").eq("email", student.email).limit(1);
    if (known?.length) { problems.push(`${label}: this email already has an account`); continue; }
    const { data, error } = await admin.auth.admin.createUser({ email: student.email, password: `${crypto.randomBytes(24).toString("base64url")}a1`, email_confirm: true, user_metadata: { full_name: student.full_name, audience: "individual" } });
    if (error || !data.user) { problems.push(`${label}: could not create the account`); continue; }
    const { error: enrolError } = await admin.rpc("enrol_student", { _officer: officer.id, _user_id: data.user.id, _payload: student });
    if (enrolError) {
      await admin.auth.admin.deleteUser(data.user.id);
      problems.push(`${label}: ${enrolError.message}`);
      continue;
    }
    added++;
  }
  flushEmailSoon();
  revalidatePath("/dashboard/institution", "layout");
  return { ok: added > 0, message: `${added} of ${rows.length} students enrolled.`, problems };
}

export async function acceptTerms(fd: FormData) {
  const viewer = await requireViewer();
  if (!z.literal("on").safeParse(fd.get("accept")).success) return;
  const supabase = await createClient();
  const { data: me } = await supabase.from("individual_profiles").select("enrolled_by").eq("user_id", viewer.id).maybeSingle();
  if (!me?.enrolled_by) return;
  await createAdminClient().from("consents").insert([
    { user_id: viewer.id, consent_type: "terms", granted: true },
    { user_id: viewer.id, consent_type: "privacy", granted: true },
  ]);
  revalidatePath("/dashboard", "layout");
}
