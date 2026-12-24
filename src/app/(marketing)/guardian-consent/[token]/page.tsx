import { PageHero, Section } from "@/components/marketing/blocks";
import { Card, CardBody, Notice } from "@/components/ui/card";
import { GuardianConsentForm } from "@/components/registration/guardian-consent-form";
import { createPublicClient } from "@/lib/supabase/public";

export const metadata = { title: "Parent or guardian consent", robots: { index: false } };

export default async function GuardianConsentPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const { data } = await createPublicClient().rpc("guardian_consent_lookup", { _token: token });
  const row = data?.[0];
  return (
    <>
      <PageHero eyebrow="Parent or guardian consent" title={row ? `${row.student_first_name} wants to take part in Torchbearer Innovate India` : "Consent link"} />
      <Section>
        <div className="mx-auto max-w-2xl">
          {!row ? <Notice tone="danger">This link isn't valid. Ask your child to check the email address they entered, or contact us.</Notice>
            : row.status !== "pending" ? <Notice tone="info">You've already answered: consent {row.status}. Contact us if you'd like to change it.</Notice>
            : (
              <Card><CardBody className="space-y-5">
                <p>Dear {row.guardian_name},</p>
                <p className="text-muted-foreground">{row.student_first_name} has registered on Torchbearer Innovate India, run by OneGrasp, Hyderabad. With your consent they can register for events, submit ideas to YGIC and receive certificates.</p>
                <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
                  <li>Their contact details are never shown publicly or to investors.</li>
                  <li>Their school or college sees only participation details, if they agree.</li>
                  <li>Photos or video of them are used only if you also agree below.</li>
                </ul>
                <GuardianConsentForm token={token} />
              </CardBody></Card>
            )}
        </div>
      </Section>
    </>
  );
}
