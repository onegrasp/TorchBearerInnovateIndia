"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { requireViewer } from "@/lib/auth";

type R = { ok: boolean; message?: string } | null;

export async function updateIndividualProfile(_prev: R, fd: FormData): Promise<R> {
  const viewer = await requireViewer();
  const s = z.object({
    full_name: z.string().trim().min(2).max(120), mobile: z.string().trim().regex(/^\+[0-9]{8,15}$/, "Mobile must include the country code"),
    state: z.string().trim().max(80), district: z.string().trim().max(80), city: z.string().trim().max(80), course_or_designation: z.string().trim().max(120), discipline: z.string().trim().max(120),
  }).safeParse({ ...Object.fromEntries(fd), mobile: String(fd.get("mobile") ?? "").replace(/[\s-]/g, "") });
  if (!s.success) return { ok: false, message: s.error.issues[0].message };
  const supabase = await createClient();
  const { full_name, mobile, ...rest } = s.data;
  const [a, b] = await Promise.all([
    supabase.from("profiles").update({ full_name, mobile }).eq("id", viewer.id),
    supabase.from("individual_profiles").update(rest).eq("user_id", viewer.id),
  ]);
  if (a.error || b.error) return { ok: false, message: (a.error ?? b.error)!.message };
  revalidatePath("/dashboard/individual/profile");
  return { ok: true, message: "Saved." };
}

export async function setConsent(type: "share_with_institution" | "investor_visibility" | "media_usage" | "marketing", granted: boolean) {
  const viewer = await requireViewer();
  const supabase = await createClient();
  if (granted) {
    await supabase.from("consents").insert({ user_id: viewer.id, consent_type: type, granted: true });
  } else {
    await supabase.from("consents").update({ withdrawn_at: new Date().toISOString() }).eq("user_id", viewer.id).eq("consent_type", type).is("withdrawn_at", null);
    if (type === "investor_visibility") await supabase.from("innovation_projects").update({ investor_visible: false }).eq("owner_id", viewer.id);
  }
  revalidatePath("/dashboard/individual/profile");
}
