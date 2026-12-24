"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth";

export async function declareConflict(assignmentId: string, hasConflict: boolean, note: string) {
  await requireRole("evaluator", "/dashboard/judge");
  const { error } = await (await createClient()).rpc("declare_conflict", { _assignment_id: assignmentId, _has_conflict: hasConflict, _note: note || null });
  revalidatePath(`/dashboard/judge/${assignmentId}`);
  return { ok: !error, message: error?.message };
}

export async function saveScores(assignmentId: string, _prev: { ok: boolean; message?: string } | null, fd: FormData) {
  await requireRole("evaluator", "/dashboard/judge");
  const supabase = await createClient();
  const { data: a } = await supabase.from("reviewer_assignments").select("rubric_id").eq("id", assignmentId).maybeSingle();
  if (!a) return { ok: false, message: "Assignment not found." };
  const { data: crit } = await supabase.from("evaluation_criteria").select("id, max_score").eq("rubric_id", a.rubric_id);
  const rows = (crit ?? []).map((c) => {
    const raw = fd.get(`score_${c.id}`);
    const score = raw === null || raw === "" ? null : Number(raw);
    return { assignment_id: assignmentId, criterion_id: c.id, score, comment: String(fd.get(`comment_${c.id}`) ?? "") || null, max: c.max_score };
  }).filter((r) => r.score !== null);
  for (const r of rows) {
    if (!z.number().min(0).max(r.max).safeParse(r.score).success) return { ok: false, message: `Scores must be between 0 and ${r.max}.` };
  }
  const { error } = await supabase.from("evaluation_scores").upsert(rows.map(({ max: _m, ...r }) => ({ ...r, updated_at: new Date().toISOString() })), { onConflict: "assignment_id,criterion_id" });
  if (error) return { ok: false, message: error.message };
  if (fd.get("intent") === "submit") {
    const { error: e2 } = await supabase.rpc("submit_review", { _assignment_id: assignmentId });
    if (e2) return { ok: false, message: e2.message };
  }
  revalidatePath(`/dashboard/judge/${assignmentId}`); revalidatePath("/dashboard/judge");
  return { ok: true, message: fd.get("intent") === "submit" ? "Review submitted. Thank you." : "Scores saved." };
}
