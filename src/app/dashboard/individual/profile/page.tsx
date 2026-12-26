import { PageTitle } from "@/components/dashboard/shell";
import { Card, CardBody, CardHeader, Notice } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/badge";
import { ConsentToggles, IndividualProfileForm } from "@/components/dashboard/profile-forms";
import { requireViewer } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { INDIVIDUAL_CATEGORIES, labelOf } from "@/lib/content";

export default async function ProfilePage() {
  const viewer = await requireViewer();
  const supabase = await createClient();
  const [{ data: profile }, { data: ind }, { data: consents }, { data: guardian }] = await Promise.all([
    supabase.from("profiles").select("full_name, mobile, email").eq("id", viewer.id).single(),
    supabase.from("individual_profiles").select("*, institutions(name)").eq("user_id", viewer.id).maybeSingle(),
    supabase.from("consents").select("consent_type, granted, withdrawn_at").eq("user_id", viewer.id),
    supabase.from("guardian_consents").select("guardian_name, guardian_email, status, token").eq("user_id", viewer.id).order("created_at", { ascending: false }).limit(1).maybeSingle(),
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
          {ind?.is_minor && (
            <Card><CardHeader title="Parent or guardian consent" action={<StatusBadge status={ind.guardian_consent_status} />} /><CardBody className="space-y-2 text-sm">
              <p>Requested from <span className="font-semibold">{guardian?.guardian_name}</span> ({guardian?.guardian_email}).</p>
              {ind.guardian_consent_status === "pending" && <Notice tone="warning">Ask them to open the email from Torchbearer Innovate India. Until then you can save drafts but can't submit or register for events.</Notice>}
              {process.env.NODE_ENV !== "production" && guardian?.status === "pending" && <p className="text-xs text-muted-foreground">Test build: guardian link <a className="underline" href={`/guardian-consent/${guardian.token}`}>/guardian-consent/…</a></p>}
            </CardBody></Card>
          )}
          <Card><CardHeader title="Privacy and consent" description="Change these any time." /><CardBody><ConsentToggles current={current} isMinor={!!ind?.is_minor} /></CardBody></Card>
        </div>
      </div>
    </>
  );
}
