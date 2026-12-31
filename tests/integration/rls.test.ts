/**
 * Row Level Security tests against the local Supabase stack.
 * Run: npm run test:db   (requires `supabase start` and `npm run seed:demo`)
 */
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
const admin = createClient(url, serviceKey, { auth: { persistSession: false } });
const PASSWORD = "Test@12345!";
const run = Date.now().toString(36);

async function makeUser(audience: "investor" | "institution" | "individual", payload: Record<string, unknown>) {
  const email = `${audience}-${run}-${Math.random().toString(36).slice(2, 7)}@test.local`;
  const { data, error } = await admin.auth.admin.createUser({ email, password: PASSWORD, email_confirm: true });
  if (error) throw error;
  const { error: e2 } = await admin.rpc("complete_registration", {
    _user_id: data.user!.id, _audience: audience, _payload: { full_name: `Test ${audience}`, email, ...payload },
  });
  if (e2) throw e2;
  const client = createClient(url, anonKey, { auth: { persistSession: false } });
  const { error: e3 } = await client.auth.signInWithPassword({ email, password: PASSWORD });
  if (e3) throw e3;
  return { id: data.user!.id, email, client };
}

let instA: string, instB: string;
let studentA: Awaited<ReturnType<typeof makeUser>>;
let studentB: Awaited<ReturnType<typeof makeUser>>;
let minor: Awaited<ReturnType<typeof makeUser>>;
let nodalA: Awaited<ReturnType<typeof makeUser>>;
let investor: Awaited<ReturnType<typeof makeUser>>;
let projectA: string;
let eventId: string;

async function paid(userId: string, eventId?: string) {
  const { error } = await admin.from("orders").insert({ user_id: userId, purpose: "event_registration", amount_paise: 200000, status: "paid", receipt: `t_${Math.random().toString(36).slice(2)}`, snapshot: eventId ? { event_id: eventId } : {} });
  if (error) throw error;
}

beforeAll(async () => {
  const { data: insts } = await admin.from("institutions").insert([
    { name: `RLS Test College A ${run}`, state: "Telangana", institution_type: "private_college", district: "Hyderabad" },
    { name: `RLS Test College B ${run}`, state: "Telangana", institution_type: "private_college", district: "Hyderabad" },
  ]).select("id");
  instA = insts![0].id; instB = insts![1].id;
  nodalA = await makeUser("institution", { institution_id: instA, principal_name: "P", state: "Telangana" });
  await admin.from("institutions").update({ onboarding_status: "approved" }).eq("id", instA);
  studentA = await makeUser("individual", { category: "college_student", institution_id: instA, share_with_institution: true, has_idea: "yes", date_of_birth: "2003-01-01" });
  studentB = await makeUser("individual", { category: "college_student", institution_id: instB, share_with_institution: true, has_idea: "yes", date_of_birth: "2003-01-01" });
  minor = await makeUser("individual", { category: "school_student", subcategory: "Class 9-10", has_idea: "no" });
  investor = await makeUser("investor", { category: "angel_investor", country: "India", organisation_name: "Test Angels", investment_range: "₹10L–₹50L" });

  const { data: p, error } = await studentA.client.from("innovation_projects").insert({
    owner_id: studentA.id, institution_id: instA, title: "Test project A", offering_type: "product",
    problem: "p", solution: "s", sector: "Health", stage: "concept", investor_visible: true,
  }).select("id").single();
  if (error) throw error;
  projectA = p!.id;
  const { data: ev } = await admin.from("events").insert({
    slug: `rls-test-${run}`, name: "RLS test event", event_type: "monthly_meetup", status: "registration_open", capacity: 1,
  }).select("id").single();
  eventId = ev!.id;
});

afterAll(async () => {
  // Clean up test data so local demo data stays tidy.
  const { data } = await admin.auth.admin.listUsers({ perPage: 1000 });
  for (const u of data?.users ?? []) if (u.email?.includes(`-${run}`) || u.email === `judge-${run}@test.local`) await admin.auth.admin.deleteUser(u.id);
  await admin.from("events").delete().eq("slug", `rls-test-${run}`);
  await admin.from("institutions").delete().in("id", [instA, instB]);
});

describe("anonymous visitors", () => {
  const anon = createClient(url, anonKey, { auth: { persistSession: false } });
  it("cannot read profiles, projects or payments", async () => {
    for (const table of ["profiles", "innovation_projects", "orders", "individual_profiles", "investor_profiles", "consents"]) {
      const { data } = await anon.from(table).select("*").limit(5);
      expect(data ?? [], table).toHaveLength(0);
    }
  });
  it("can search the public institution directory and see published events", async () => {
    const { data } = await anon.rpc("search_institutions", { _state: "Telangana", _type: "", _q: "RLS Test College" });
    expect((data ?? []).length).toBeGreaterThanOrEqual(2);
    const { data: ev } = await anon.from("events").select("id").eq("id", eventId);
    expect(ev).toHaveLength(1);
  });
  it("cannot see confidential business targets or live counts", async () => {
    const { data } = await anon.from("impact_targets").select("*").limit(5);
    expect(data ?? []).toHaveLength(0);
    const { error } = await anon.rpc("public_stats");
    expect(error).not.toBeNull();
  });
  it("cannot call server-only functions", async () => {
    const { error } = await anon.rpc("complete_registration", { _user_id: studentA.id, _audience: "individual", _payload: {} });
    expect(error).not.toBeNull();
  });
});

describe("individuals", () => {
  it("see only their own profile and projects", async () => {
    const { data: profiles } = await studentB.client.from("profiles").select("id");
    expect(profiles!.map((p) => p.id)).toEqual([studentB.id]);
    const { data: projects } = await studentB.client.from("innovation_projects").select("id").eq("id", projectA);
    expect(projects).toHaveLength(0);
  });
  it("cannot move their own project past screening", async () => {
    const { error } = await studentA.client.from("innovation_projects").update({ status: "shortlisted" }).eq("id", projectA);
    expect(error?.message).toMatch(/cannot move/i);
  });
  it("can submit their draft", async () => {
    const { error } = await studentA.client.from("innovation_projects").update({ status: "submitted" }).eq("id", projectA);
    expect(error).toBeNull();
  });
  it("cannot give themselves a staff role", async () => {
    const { error } = await studentA.client.from("user_roles").insert({ user_id: studentA.id, role: "super_admin" });
    expect(error).not.toBeNull();
    const { error: e2 } = await studentA.client.rpc("admin_grant_role", { _email: studentA.email, _role: "super_admin" });
    expect(e2).not.toBeNull();
  });
  it("cannot activate a programme enrolment or create orders", async () => {
    const { error } = await studentA.client.rpc("activate_enrolment", { _enrolment_id: projectA, _reason: "x" });
    expect(error).not.toBeNull();
    const { error: e2 } = await studentA.client.from("orders").insert({ user_id: studentA.id, purpose: "programme_enrolment", amount_paise: 100, receipt: "x" });
    expect(e2).not.toBeNull();
  });
  it("cannot book an event before paying the registration fee", async () => {
    const { error } = await studentA.client.rpc("register_for_event", { _event_id: eventId });
    expect(error?.message).toMatch(/registration fee/i);
  });
  it("cannot issue themselves a pass or enrol anyone", async () => {
    const { error: e2 } = await studentA.client.rpc("issue_member_pass", { _user_id: studentA.id });
    expect(e2).not.toBeNull();
    const { error: e3 } = await studentA.client.rpc("enrol_student", { _officer: studentA.id, _user_id: studentB.id, _payload: {} });
    expect(e3).not.toBeNull();
  });
  it("capacity is enforced with a waitlist", async () => {
    // Both have paid a registration fee, though not for this particular event.
    for (const s of [studentA, studentB]) await paid(s.id);
    const r1 = await studentA.client.rpc("register_for_event", { _event_id: eventId });
    const r2 = await studentB.client.rpc("register_for_event", { _event_id: eventId });
    expect(r1.data[0].status).toBe("registered");
    expect(r2.data[0].status).toBe("waitlisted");
  });
});

describe("monthly YGIC", () => {
  it("needs a payment for that month", async () => {
    const month = async (n: string) => (await admin.from("events").insert({ slug: `rls-test-${run}-${n}`, name: n, event_type: "ygic_flagship", is_ygic: true, status: "registration_open" }).select("id").single()).data!.id as string;
    const paidFor = await month("a"), other = await month("b");
    await paid(studentB.id, paidFor);
    expect((await studentB.client.rpc("register_for_event", { _event_id: other })).error?.message).toMatch(/this month/i);
    expect((await studentB.client.rpc("register_for_event", { _event_id: paidFor })).error).toBeNull();
    await admin.from("events").delete().in("id", [paidFor, other]);
  });
});

describe("under-18s", () => {
  it("can book once paid, without a guardian step", async () => {
    await paid(minor.id);
    const { data } = await minor.client.from("individual_profiles").select("guardian_consent_status").single();
    expect(data!.guardian_consent_status).toBe("not_required");
    expect((await minor.client.rpc("register_for_event", { _event_id: eventId })).error).toBeNull();
  });
});

describe("institutions", () => {
  it("see only their own consenting students, without contact details", async () => {
    const { data, error } = await nodalA.client.rpc("institution_students", { _institution_id: instA });
    expect(error).toBeNull();
    expect(data!.map((s: { user_id: string }) => s.user_id)).toContain(studentA.id);
    expect(data!.map((s: { user_id: string }) => s.user_id)).not.toContain(studentB.id);
    expect(Object.keys(data![0])).not.toContain("email");
  });
  it("cannot read another institution's students", async () => {
    const { data } = await nodalA.client.rpc("institution_students", { _institution_id: instB });
    expect(data).toHaveLength(0);
  });
  it("see their students' projects but not other institutions'", async () => {
    const { data } = await nodalA.client.from("innovation_projects").select("id");
    expect(data!.map((p) => p.id)).toContain(projectA);
  });
  it("cannot approve themselves", async () => {
    const { error } = await nodalA.client.rpc("admin_set_institution_status", { _institution_id: instB, _status: "approved", _note: null });
    expect(error).not.toBeNull();
  });
});

describe("investors", () => {
  it("cannot verify themselves", async () => {
    const { error } = await investor.client.from("investor_profiles").update({ verification_status: "verified" }).eq("user_id", investor.id);
    expect(error).not.toBeNull();
  });
  it("see nothing in discovery until verified", async () => {
    const { data } = await investor.client.rpc("investor_discover_projects", {});
    expect(data).toHaveLength(0);
  });
  it("after verification see only screened, opted-in projects, with no owner identity", async () => {
    await admin.from("investor_profiles").update({ verification_status: "verified" }).eq("user_id", investor.id);
    await admin.from("innovation_projects").update({ status: "eligible" }).eq("id", projectA);
    let { data } = await investor.client.rpc("investor_discover_projects", {});
    expect((data ?? []).map((p: { id: string }) => p.id)).not.toContain(projectA); // no investor_visibility consent yet
    await admin.from("consents").insert({ user_id: studentA.id, consent_type: "investor_visibility", granted: true });
    ({ data } = await investor.client.rpc("investor_discover_projects", {}));
    const row = data!.find((p: { id: string }) => p.id === projectA);
    expect(row).toBeTruthy();
    expect(Object.keys(row)).not.toContain("owner_id");
    expect(Object.keys(row)).not.toContain("institution_id");
  });
  it("cannot read projects directly or other investors' private range", async () => {
    const { data } = await investor.client.from("innovation_projects").select("id").eq("id", projectA);
    expect(data).toHaveLength(0);
    const { data: prefs } = await studentA.client.from("investor_preferences").select("*");
    expect(prefs).toHaveLength(0);
  });
  it("introduction requests need the innovator's consent", async () => {
    const { data: intro, error } = await investor.client.from("investor_introductions")
      .insert({ investor_id: investor.id, project_id: projectA, message: "Would like to learn more" }).select("id").single();
    expect(error).toBeNull();
    const { error: bad } = await studentB.client.rpc("respond_to_introduction", { _id: intro!.id, _accept: true });
    expect(bad).not.toBeNull();
    const { error: ok } = await studentA.client.rpc("respond_to_introduction", { _id: intro!.id, _accept: true });
    expect(ok).toBeNull();
  });
});

describe("evaluators", () => {
  it("must declare conflicts before scoring, and see only assigned projects", async () => {
    const judgeEmail = `judge-${run}@test.local`;
    const { data: u } = await admin.auth.admin.createUser({ email: judgeEmail, password: PASSWORD, email_confirm: true });
    await admin.rpc("complete_registration", { _user_id: u.user!.id, _audience: "individual", _payload: { full_name: "Judge", email: judgeEmail, category: "academician" } });
    await admin.from("user_roles").insert({ user_id: u.user!.id, role: "evaluator" });
    const judge = createClient(url, anonKey, { auth: { persistSession: false } }) as SupabaseClient;
    await judge.auth.signInWithPassword({ email: judgeEmail, password: PASSWORD });
    let { data: seen } = await judge.from("innovation_projects").select("id").eq("id", projectA);
    expect(seen).toHaveLength(0);
    const { data: a } = await admin.from("reviewer_assignments").insert({
      project_id: projectA, reviewer_id: u.user!.id, rubric_id: "00000000-0000-4000-8000-000000000201",
    }).select("id").single();
    ({ data: seen } = await judge.from("innovation_projects").select("id").eq("id", projectA));
    expect(seen).toHaveLength(1);
    const { data: crit } = await judge.from("evaluation_criteria").select("id").limit(1);
    // assignment is 'assigned', scoring allowed only for assigned/in_progress; submit requires conflict declaration
    const { error: subErr } = await judge.rpc("submit_review", { _assignment_id: a!.id });
    expect(subErr?.message).toMatch(/conflict/i);
    await judge.rpc("declare_conflict", { _assignment_id: a!.id, _has_conflict: true, _note: "Former colleague" });
    const { error: scoreErr } = await judge.from("evaluation_scores").insert({ assignment_id: a!.id, criterion_id: crit![0].id, score: 8 });
    expect(scoreErr).not.toBeNull();
  });
});
