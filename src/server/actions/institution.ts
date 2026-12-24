"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth";
import { getMyInstitution } from "@/lib/data/institution";

export async function createInviteCode() {
  const v = await requireRole("institution", "/dashboard/institution");
  const mine = await getMyInstitution(v.id);
  if (!mine || mine.institution.onboarding_status !== "approved") return { ok: false, message: "Available once your institution is approved." };
  const supabase = await createClient();
  const { error } = await supabase.from("institution_invitation_codes").insert({ institution_id: mine.institution.id, created_by: v.id });
  revalidatePath("/dashboard/institution/invite");
  return { ok: !error, message: error?.message };
}

export async function deactivateInviteCode(code: string) {
  await requireRole("institution", "/dashboard/institution");
  const supabase = await createClient();
  await supabase.from("institution_invitation_codes").update({ is_active: false }).eq("code", code);
  revalidatePath("/dashboard/institution/invite");
}
