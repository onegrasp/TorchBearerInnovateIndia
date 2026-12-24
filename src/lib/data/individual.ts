import "server-only";
import { createClient } from "@/lib/supabase/server";

export async function getIndividualContext(uid: string) {
  const supabase = await createClient();
  const [profile, projects, regs, apps, enrol, recs, guardian, discovery] = await Promise.all([
    supabase.from("individual_profiles").select("*, institutions(name)").eq("user_id", uid).maybeSingle(),
    supabase.from("innovation_projects").select("id, title, status, stage, sector, updated_at, clarification_request").eq("owner_id", uid).order("updated_at", { ascending: false }),
    supabase.from("event_registrations").select("id, status, ticket_code, events(id, slug, name, starts_at, venue_name, status)").eq("user_id", uid).neq("status", "cancelled"),
    supabase.from("programme_applications").select("id, status, created_at, source").eq("user_id", uid).order("created_at", { ascending: false }),
    supabase.from("programme_enrolments").select("id, status, price_paise, funding").eq("user_id", uid).order("created_at", { ascending: false }).limit(1).maybeSingle(),
    supabase.from("programme_recommendations").select("id, status, reason").eq("user_id", uid).in("status", ["recommended", "clarification_requested"]),
    supabase.from("guardian_consents").select("guardian_name, guardian_email, status, token").eq("user_id", uid).order("created_at", { ascending: false }).limit(1).maybeSingle(),
    supabase.from("discovery_progress").select("step_key").eq("user_id", uid),
  ]);
  return {
    profile: profile.data, projects: projects.data ?? [], registrations: regs.data ?? [], applications: apps.data ?? [],
    enrolment: enrol.data, recommendations: recs.data ?? [], guardian: guardian.data, discovery: (discovery.data ?? []).map((d) => d.step_key),
  };
}

export const DISCOVERY_STEPS = [
  { key: "strengths", t: "Discover your strengths and interests", d: "Write down three things you're good at and three topics you can't stop reading about." },
  { key: "sectors", t: "Explore sectors and problem areas", d: "Pick two sectors. List problems people around you face in each." },
  { key: "orientation", t: "Attend an orientation or training", d: "Join a monthly Hyderabad event or programme orientation.", href: "/events" },
  { key: "problem", t: "Identify one problem", d: "Choose the problem you care about most and can talk to people who have it." },
  { key: "solutions", t: "Generate possible solutions", d: "Sketch at least five different ways to solve it." },
  { key: "validate", t: "Select and validate an idea with a mentor", d: "Talk to five people who have the problem. Keep what they actually need." },
  { key: "concept", t: "Develop a product or service concept", d: "Describe what it is, who uses it and how." },
  { key: "business_model", t: "Create a basic business model", d: "Who pays, who benefits, what it costs to deliver." },
  { key: "pitch", t: "Prepare a pitch", d: "A three-minute story: problem, solution, why you." },
  { key: "submit", t: "Submit to YGIC or another showcase", d: "Create your project and submit it for screening.", href: "/dashboard/individual/projects/new" },
] as const;
