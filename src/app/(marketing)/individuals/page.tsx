import { photo } from "@/lib/media";
import { Check } from "lucide-react";
import { PageHero, Section, SectionHeading } from "@/components/marketing/blocks";
import { RegisterButton } from "@/components/registration/registration-modal";
import { WHO_CAN_PARTICIPATE } from "@/lib/content";

export const metadata = {
  title: "Innovation programme for students and founders",
  description: "Submit your idea to YGIC, or find one. For students, graduates, entrepreneurs, researchers and professionals.",
  alternates: { canonical: "/individuals" },
};

export default function IndividualsPage() {
  return (
    <>
      <PageHero crumbs="For individuals" photo={photo("ygic-073")} eyebrow="For individuals" title="Whether you have an idea or not, start here." intro="Students from Class 6, ITI and diploma students, graduates, entrepreneurs, researchers, faculty, professionals and government employees.">
        <RegisterButton audience="individual" variant="gold" />
      </PageHero>
      <Section>
        <div className="grid gap-10 lg:grid-cols-2">
          <div>
            <SectionHeading title="What your dashboard does" />
            <ul className="mt-6 space-y-3">
              {["Shows one clear next step, always", "Submit an idea and follow it through screening, judging and presentation", "Or start the discovery path if you don't have an idea yet", "Register for monthly Hyderabad events and get a QR ticket", "Apply for the Torchbearer Programme if you want structured help", "Keep your certificates, with IDs anyone can verify"].map((x) => <li key={x} className="flex gap-2.5"><Check className="mt-1 size-4 shrink-0 text-accent-strong" aria-hidden />{x}</li>)}
            </ul>
          </div>
          <div>
            <SectionHeading title="Who it's for" />
            <ul className="mt-6 grid gap-2 sm:grid-cols-2">
              {WHO_CAN_PARTICIPATE.slice(0, 8).map((w) => <li key={w.group} className="rounded-md border border-border bg-white p-3"><p className="font-semibold text-primary">{w.group}</p><p className="text-sm text-muted-foreground">{w.detail}</p></li>)}
            </ul>
            <p className="mt-6 text-sm text-muted-foreground">Under 18? Your parent or guardian will get a consent request. Your contact details are never shown to investors or published.</p>
          </div>
        </div>
      </Section>
    </>
  );
}
