import "server-only";
import { createClient } from "@/lib/supabase/server";

export async function getMyInstitution(uid: string) {
  const supabase = await createClient();
  const { data: m } = await supabase.from("institution_members").select("status, member_role, institutions(*)").eq("user_id", uid).in("member_role", ["nodal_officer", "faculty_coordinator"]).limit(1).maybeSingle();
  if (!m) return null;
  return { membership: m, institution: m.institutions as unknown as {
    id: string; name: string; state: string; district: string | null; institution_type: string; onboarding_status: string; review_note: string | null; website: string | null; departments: string[]; student_strength_band: string | null; source: string;
  } };
}
