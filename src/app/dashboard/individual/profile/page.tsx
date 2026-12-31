import { PageTitle } from "@/components/dashboard/shell";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { ConsentToggles, IndividualProfileForm } from "@/components/dashboard/profile-forms";
import { requireViewer } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { INDIVIDUAL_CATEGORIES, labelOf } from "@/lib/content";

export default async function ProfilePage() {
  const viewer = await requireViewer();
  const supabase = await createClient();
  const [{ data: profile }, { data: ind }, { data: consents }] = await Promise.all([
    supabase.from("profiles").select("full_name, mobile, email").eq("id", viewer.id).single(),
    supabase.from("individual_profiles").select("*, institutions(name)").eq("user_id", viewer.id).maybeSingle(),
    supabase.from("consents").select("consent_type, granted, withdrawn_at").eq("user_id", viewer.id),
  ]);
  const current: Record<string, boolean> = {};
  (consents ?? []).forEach((c) => { if (c.granted && !c.withdrawn_at) current[c.consent_type] = true; });
  return (
    <>
      <PageTitle title="My profile" description={`${labelOf(INDIVIDUAL_CATEGORIES, ind?.category)}${ind?.subcategory ? ` · ${ind.subcategory}` : ""}${ind?.institutions ? ` · ${(ind.institutions as { name: string }).name}` : ""}`} />
      <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        <Card><CardHeader title="Your details" description={profile?.email} /><CardBody>
          <IndividualProfileForm p={{ full_name: profile!.full_name, mobile: profile!.mobile, state: ind?.state, district: ind?.district, city: ind?.city, course_or_designation: ind?.course_or_designation, discipline: ind?.discipline }} />
        </CardBody></Card>
        <div className="space-y-6">
          <Card><CardHeader title="Privacy and consent" description="Change these any time." /><CardBody><ConsentToggles current={current} isMinor={!!ind?.is_minor} /></CardBody></Card>
        </div>
      </div>
    </>
  );
}
