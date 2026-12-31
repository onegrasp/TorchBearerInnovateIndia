import { RegistrationPay } from "@/components/dashboard/registration-pay";
import { AcceptTerms } from "@/components/dashboard/accept-terms";
import { PageTitle } from "@/components/dashboard/shell";
import { Card, CardBody, CardHeader, Notice } from "@/components/ui/card";
import { getFee, getUpcomingMonths, hasAccess } from "@/lib/access";
import { createClient } from "@/lib/supabase/server";
import type { Viewer } from "@/lib/auth";
import { formatINR } from "@/lib/utils";

const BENEFITS = {
  individual: ["Your member ID pass with a QR code", "Your ticket for the month you choose", "Projects, events, discovery path and certificates"],
  institution: ["Enrol your students from your college portal at no extra charge", "Your member ID pass and ticket for the month you choose", "Student directory, submissions and reports"],
  investor: ["Your member ID pass and ticket for the month you choose", "Explore all events", "Screened projects and introductions, after we verify your organisation"],
};

/** Members see their dashboard after paying the registration fee. Staff, judges and enrolled students pass straight through. */
export async function MemberGate({ viewer, children }: { viewer: Viewer; children: React.ReactNode }) {
  const supabase = await createClient();
  if (await hasAccess()) {
    const { data: me } = await supabase.from("individual_profiles").select("enrolled_by").eq("user_id", viewer.id).maybeSingle();
    if (me?.enrolled_by) {
      const { data: terms } = await supabase.from("consents").select("id").eq("user_id", viewer.id).eq("consent_type", "terms").limit(1);
      if (!terms?.length) return <AcceptTerms />;
    }
    return children;
  }
  const audience = viewer.audience === "staff" ? "individual" : viewer.audience;
  const [fee, months, { data: profile }] = await Promise.all([
    getFee(audience),
    getUpcomingMonths(),
    supabase.from("profiles").select("preferred_event_id").eq("id", viewer.id).maybeSingle(),
  ]);
  return (
    <>
      <PageTitle title={`Welcome, ${viewer.fullName.split(" ")[0]}`} description="One step left: pay your registration fee to activate your account." />
      <Card className="max-w-2xl">
        <CardHeader title={fee ? `${formatINR(fee.amount_paise)}, including ${fee.tax_rate_bps / 100}% GST` : "Registration fee"} description="Covers one monthly programme." />
        <CardBody className="space-y-5">
          <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">{BENEFITS[audience].map((b) => <li key={b}>{b}</li>)}</ul>
          {fee ? (
            <RegistrationPay months={months} preferred={profile?.preferred_event_id} amountPaise={fee.amount_paise} terms={fee.terms_version} open={fee.payments_enabled} />
          ) : <Notice tone="info">Payment is not open yet.</Notice>}
        </CardBody>
      </Card>
    </>
  );
}
