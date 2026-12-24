/**
 * Local demo data ONLY. Never run against production.
 * Creates sample institutions, one sample event, and one demo account per role.
 * Usage: npm run seed:demo   (reads .env.local)
 */
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY!;
if (!url || !key) throw new Error("Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY");
if (!/127\.0\.0\.1|localhost/.test(url) && process.env.ALLOW_DEMO_SEED !== "yes") {
  throw new Error("Refusing to seed demo data outside a local database");
}
const db = createClient(url, key, { auth: { persistSession: false } });
const PASSWORD = "Demo@12345";

const institutions = [
  ["Jawaharlal Nehru Technological University Hyderabad", "Telangana", "university", "Hyderabad"],
  ["Osmania University", "Telangana", "university", "Hyderabad"],
  ["Government Junior College, Nampally", "Telangana", "government_college", "Hyderabad"],
  ["Zilla Parishad High School, Medchal", "Telangana", "government_school", "Medchal-Malkajgiri"],
  ["Government Polytechnic, Masab Tank", "Telangana", "polytechnic", "Hyderabad"],
  ["Government ITI, Mallepally", "Telangana", "iti", "Hyderabad"],
  ["Andhra University", "Andhra Pradesh", "university", "Visakhapatnam"],
  ["Sri Venkateswara University", "Andhra Pradesh", "university", "Tirupati"],
  ["Yogi Vemana University", "Andhra Pradesh", "university", "Kadapa"],
  ["Government Degree College, Kadapa", "Andhra Pradesh", "government_college", "Kadapa"],
  ["Zilla Parishad High School, Proddatur", "Andhra Pradesh", "government_school", "Kadapa"],
  ["Government Polytechnic, Vijayawada", "Andhra Pradesh", "polytechnic", "NTR"],
];

async function ensureUser(email: string, full_name: string, audience: string, payload: Record<string, unknown>) {
  const { data: list } = await db.auth.admin.listUsers({ perPage: 200 });
  let user = list?.users.find((u) => u.email === email);
  if (!user) {
    const { data, error } = await db.auth.admin.createUser({ email, password: PASSWORD, email_confirm: true });
    if (error) throw error;
    user = data.user!;
  }
  const { data: existing } = await db.from("profiles").select("id").eq("id", user.id).maybeSingle();
  if (!existing) {
    const { error } = await db.rpc("complete_registration", {
      _user_id: user.id, _audience: audience, _payload: { full_name, email, ...payload },
    });
    if (error) throw error;
  }
  return user.id;
}

async function main() {
  const { count } = await db.from("institutions").select("*", { count: "exact", head: true });
  if (!count) {
    const { error } = await db.from("institutions").insert(
      institutions.map(([name, state, institution_type, district]) => ({
        name, state, institution_type, district, source: "directory", in_target_list: true,
      })),
    );
    if (error) throw error;
  }
  const { data: existingEvent } = await db.from("events").select("id").eq("slug", "sample-hyderabad-meetup").maybeSingle();
  if (!existingEvent) {
    const { error: evErr } = await db.from("events").insert([
      {
        slug: "sample-hyderabad-meetup", name: "Sample: Monthly Hyderabad Innovation Meetup",
        event_type: "monthly_meetup", is_ygic: false, summary: "Demo listing to test registration. Replace with a confirmed 2027 event.",
        description: "This is local demo data. The admin publishes the real date, venue, capacity and fee.",
        theme: "Ideas for everyday problems", status: "registration_open", capacity: 120,
        eligible_audiences: ["individual", "institution", "investor"], venue_name: "Venue to be confirmed",
      },
      {
        slug: "sample-ygic-2027", name: "Sample: YGIC 2027 Championship", event_type: "ygic_flagship", is_ygic: true,
        summary: "Demo listing for the flagship championship. Dates are set by the admin once confirmed.",
        status: "registration_open", eligible_audiences: ["individual"], venue_name: "Venue to be confirmed", capacity: null, description: null, theme: null,
      },
    ]);
    if (evErr) throw evErr;
  }

  const { data: jntu } = await db.from("institutions").select("id").eq("name", institutions[0][0]).single();

  const admin = await ensureUser("admin@demo.local", "Demo Super Admin", "individual", {
    category: "working_professional", has_idea: "no",
  });
  await db.from("user_roles").upsert({ user_id: admin, role: "super_admin" });
  await db.from("profiles").update({ primary_audience: "staff" }).eq("id", admin);

  const judge = await ensureUser("judge@demo.local", "Demo Judge", "individual", { category: "academician", has_idea: "no" });
  await db.from("user_roles").upsert({ user_id: judge, role: "evaluator" });

  const investor = await ensureUser("investor@demo.local", "Demo Investor", "investor", {
    category: "angel_investor", country: "India", organisation_name: "Demo Angel Network",
    sectors: ["Agriculture", "Health"], preferred_stages: ["prototype", "mvp"], engagement_types: ["equity", "mentoring"],
  });
  await db.from("investor_profiles").update({ verification_status: "verified" }).eq("user_id", investor);

  await ensureUser("institution@demo.local", "Demo Nodal Officer", "institution", {
    institution_id: jntu!.id, principal_name: "Demo Principal", designation: "Professor and Innovation Cell Lead",
    official_email: "innovation@demo.local", state: "Telangana",
  });
  await db.from("institutions").update({ onboarding_status: "approved" }).eq("id", jntu!.id);

  const student = await ensureUser("student@demo.local", "Demo Student", "individual", {
    category: "college_student", subcategory: "B.Tech", state: "Telangana", district: "Hyderabad",
    institution_id: jntu!.id, share_with_institution: true, has_idea: "yes", date_of_birth: "2004-05-10",
  });
  const { data: proj } = await db.from("innovation_projects").select("id").eq("owner_id", student).maybeSingle();
  if (!proj) {
    const { data: p } = await db.from("innovation_projects").insert({
      owner_id: student, institution_id: jntu!.id, title: "Low-cost soil moisture alerts for small farms",
      offering_type: "product", problem: "Small farmers over- or under-water because they cannot measure soil moisture.",
      solution: "A ₹600 sensor that sends an SMS when a field needs water.", sector: "Agriculture", stage: "prototype",
      intended_users: "Smallholder farmers in AP and Telangana", support_required: ["mentoring", "prototype_support"],
      investor_visible: true, status: "eligible",
    }).select("id").single();
    await db.from("consents").insert({ user_id: student, consent_type: "investor_visibility", granted: true });
    await db.from("reviewer_assignments").insert({
      project_id: p!.id, reviewer_id: judge, rubric_id: "00000000-0000-4000-8000-000000000201", assigned_by: admin,
    });
  }
  console.log("Demo data ready. All demo accounts use the password:", PASSWORD);
  console.log("admin@demo.local, judge@demo.local, investor@demo.local, institution@demo.local, student@demo.local");
}
main().catch((e) => { console.error(e); process.exit(1); });
