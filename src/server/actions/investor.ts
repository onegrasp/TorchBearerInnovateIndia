"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth";

export async function toggleSaveProject(projectId: string, save: boolean) {
  const v = await requireRole("investor", "/dashboard/investor");
  const supabase = await createClient();
  const { error } = save
    ? await supabase.from("saved_projects").insert({ investor_id: v.id, project_id: projectId })
    : await supabase.from("saved_projects").delete().eq("investor_id", v.id).eq("project_id", projectId);
  revalidatePath("/dashboard/investor/discover"); revalidatePath("/dashboard/investor/saved");
  return { ok: !error, message: error?.message };
}

const introSchema = z.object({ projectId: z.string().uuid(), kind: z.enum(["introduction", "meeting", "pitch_deck"]), message: z.string().trim().min(20, "Write a short note (at least 20 characters) so the innovator knows why you're interested").max(1000) });

export async function requestIntroduction(input: z.infer<typeof introSchema>) {
  const v = await requireRole("investor", "/dashboard/investor");
  const p = introSchema.safeParse(input);
  if (!p.success) return { ok: false, message: p.error.issues[0].message };
  const supabase = await createClient();
  const { error } = await supabase.from("investor_introductions").insert({
    investor_id: v.id, project_id: p.data.projectId, kind: p.data.kind, message: p.data.message,
    stage: p.data.kind === "meeting" ? "meeting_requested" : "introduction_requested",
  });
  if (error) return { ok: false, message: error.code === "23505" ? "You've already sent this request." : "Only verified investors can request introductions." };
  revalidatePath("/dashboard/investor/pipeline");
  return { ok: true, message: "Request sent. The innovator decides whether to accept; you'll be notified." };
}

export async function updateInvestorPrefs(_prev: { ok: boolean; message?: string } | null, fd: FormData) {
  const v = await requireRole("investor", "/dashboard/investor");
  const supabase = await createClient();
  const { error } = await supabase.from("investor_profiles").update({
    website: String(fd.get("website") ?? "") || null, designation: String(fd.get("designation") ?? "") || null,
    hq_city: String(fd.get("hq_city") ?? "") || null,
    sectors: fd.getAll("sectors").map(String), preferred_stages: fd.getAll("preferred_stages").map(String),
    engagement_types: fd.getAll("engagement_types").map(String),
  }).eq("user_id", v.id);
  await supabase.from("investor_preferences").upsert({ user_id: v.id, investment_range: String(fd.get("investment_range") ?? "") || null, updated_at: new Date().toISOString() });
  revalidatePath("/dashboard/investor/profile");
  return { ok: !error, message: error ? error.message : "Saved." };
}
