"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { requireViewer } from "@/lib/auth";

export type FormState = { ok: boolean; message?: string; fieldErrors?: Record<string, string> } | null;

const projectSchema = z.object({
  title: z.string().trim().min(3, "Give your project a short title").max(140),
  offering_type: z.enum(["product", "service"], { error: "Choose product or service" }),
  problem: z.string().trim().min(20, "Describe the problem in at least a couple of sentences").max(3000),
  solution: z.string().trim().min(20, "Describe your proposed solution").max(3000),
  sector: z.string().trim().min(2, "Choose a sector"),
  stage: z.enum(["concept", "research", "prototype", "mvp", "pilot", "market_ready"], { error: "Choose a stage" }),
  intended_users: z.string().trim().max(1000).optional().default(""),
  impact: z.string().trim().max(1500).optional().default(""),
  support_required: z.array(z.string()).default([]),
  demo_url: z.string().trim().max(300).optional().default("").refine((v) => !v || /^https:\/\/.+/.test(v), "Use a link that starts with https://"),
  team_type: z.enum(["individual", "team"]).default("individual"),
  team_members: z.string().trim().max(1000).optional().default(""),
  event_id: z.string().uuid().optional().or(z.literal("")).default(""),
  investor_visible: z.boolean().default(false),
  institution_visible: z.boolean().default(true),
  intent: z.enum(["draft", "submit"]).default("draft"),
});

function parse(fd: FormData) {
  return projectSchema.safeParse({
    ...Object.fromEntries(fd),
    support_required: fd.getAll("support_required").map(String),
    investor_visible: fd.get("investor_visible") === "on",
    institution_visible: fd.get("institution_visible") === "on",
  });
}

function errors(e: z.ZodError) {
  const out: Record<string, string> = {};
  e.issues.forEach((i) => { out[String(i.path[0])] ??= i.message; });
  return out;
}

async function syncTeam(supabase: Awaited<ReturnType<typeof createClient>>, projectId: string, members: string) {
  await supabase.from("project_team_members").delete().eq("project_id", projectId);
  const rows = members.split("\n").map((l) => l.trim()).filter(Boolean).slice(0, 10).map((l) => {
    const [name, role] = l.split(/\s+[-–—]\s+/);
    return { project_id: projectId, name: name.slice(0, 120), role: role?.slice(0, 80) ?? null };
  });
  if (rows.length) await supabase.from("project_team_members").insert(rows);
}

async function guardMinorSubmission(supabase: Awaited<ReturnType<typeof createClient>>, uid: string) {
  const { data } = await supabase.from("individual_profiles").select("is_minor, guardian_consent_status").eq("user_id", uid).maybeSingle();
  return !(data?.is_minor && data.guardian_consent_status !== "granted");
}

async function syncInvestorConsent(supabase: Awaited<ReturnType<typeof createClient>>, uid: string, on: boolean) {
  const { data } = await supabase.from("consents").select("id").eq("user_id", uid).eq("consent_type", "investor_visibility").eq("granted", true).is("withdrawn_at", null).maybeSingle();
  if (on && !data) await supabase.from("consents").insert({ user_id: uid, consent_type: "investor_visibility", granted: true });
}

export async function createProject(_prev: FormState, fd: FormData): Promise<FormState> {
  const viewer = await requireViewer();
  const parsed = parse(fd);
  if (!parsed.success) return { ok: false, message: "Please check the highlighted fields.", fieldErrors: errors(parsed.error) };
  const { team_members, intent, event_id, ...p } = parsed.data;
  const supabase = await createClient();
  if (intent === "submit" && !(await guardMinorSubmission(supabase, viewer.id))) {
    return { ok: false, message: "Your parent or guardian needs to give consent before you can submit. You can save a draft now." };
  }
  const { data: ind } = await supabase.from("individual_profiles").select("institution_id").eq("user_id", viewer.id).maybeSingle();
  const { data, error } = await supabase.from("innovation_projects").insert({
    ...p, owner_id: viewer.id, institution_id: ind?.institution_id ?? null, event_id: event_id || null,
    demo_url: p.demo_url || null, status: intent === "submit" ? "submitted" : "draft",
  }).select("id").single();
  if (error) return { ok: false, message: error.message };
  await syncTeam(supabase, data.id, team_members);
  if (p.investor_visible) await syncInvestorConsent(supabase, viewer.id, true);
  revalidatePath("/dashboard/individual");
  redirect(`/dashboard/individual/projects/${data.id}?${intent === "submit" ? "submitted" : "saved"}=1`);
}

export async function updateProject(projectId: string, _prev: FormState, fd: FormData): Promise<FormState> {
  const viewer = await requireViewer();
  const parsed = parse(fd);
  if (!parsed.success) return { ok: false, message: "Please check the highlighted fields.", fieldErrors: errors(parsed.error) };
  const { team_members, intent, event_id, ...p } = parsed.data;
  const supabase = await createClient();
  if (intent === "submit" && !(await guardMinorSubmission(supabase, viewer.id))) {
    return { ok: false, message: "Your parent or guardian needs to give consent before you can submit." };
  }
  const { error } = await supabase.from("innovation_projects").update({ ...p, event_id: event_id || null, demo_url: p.demo_url || null }).eq("id", projectId);
  if (error) return { ok: false, message: error.message };
  await syncTeam(supabase, projectId, team_members);
  if (p.investor_visible) await syncInvestorConsent(supabase, viewer.id, true);
  if (intent === "submit") {
    const { error: e2 } = await supabase.from("innovation_projects").update({ status: "submitted", clarification_request: null }).eq("id", projectId);
    if (e2) return { ok: false, message: e2.message };
  }
  revalidatePath(`/dashboard/individual/projects/${projectId}`);
  redirect(`/dashboard/individual/projects/${projectId}?${intent === "submit" ? "submitted" : "saved"}=1`);
}

export async function setProjectVisibility(projectId: string, field: "investor_visible" | "institution_visible", value: boolean) {
  const viewer = await requireViewer();
  const supabase = await createClient();
  await supabase.from("innovation_projects").update({ [field]: value }).eq("id", projectId).eq("owner_id", viewer.id);
  if (field === "investor_visible" && value) await syncInvestorConsent(supabase, viewer.id, true);
  revalidatePath(`/dashboard/individual/projects/${projectId}`);
}

export async function withdrawProject(projectId: string) {
  await requireViewer();
  const supabase = await createClient();
  await supabase.from("innovation_projects").update({ status: "withdrawn" }).eq("id", projectId);
  revalidatePath(`/dashboard/individual/projects/${projectId}`);
}

export async function respondIntroduction(id: string, accept: boolean, projectId: string) {
  await requireViewer();
  const supabase = await createClient();
  const { error } = await supabase.rpc("respond_to_introduction", { _id: id, _accept: accept });
  revalidatePath(`/dashboard/individual/projects/${projectId}`);
  return { ok: !error, message: error?.message };
}

export async function chooseJourney(path: "has_idea" | "discover") {
  const viewer = await requireViewer();
  const supabase = await createClient();
  await supabase.from("individual_profiles").update({ journey_path: path, has_idea: path === "has_idea" ? "yes" : "no" }).eq("user_id", viewer.id);
  revalidatePath("/dashboard/individual");
  redirect(path === "has_idea" ? "/dashboard/individual/projects/new" : "/dashboard/individual/discover");
}

export async function toggleDiscoveryStep(step: string, done: boolean) {
  const viewer = await requireViewer();
  const supabase = await createClient();
  if (done) await supabase.from("discovery_progress").upsert({ user_id: viewer.id, step_key: step });
  else await supabase.from("discovery_progress").delete().eq("user_id", viewer.id).eq("step_key", step);
  revalidatePath("/dashboard/individual/discover");
  revalidatePath("/dashboard/individual");
}
