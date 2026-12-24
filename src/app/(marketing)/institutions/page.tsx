import { JourneyStrip } from "@/components/marketing/journey-strip";
import { photo } from "@/lib/media";
import { Check } from "lucide-react";
import { PageHero, Section, SectionHeading } from "@/components/marketing/blocks";
import { RegisterButton } from "@/components/registration/registration-modal";
import { getFaqs } from "@/lib/data/public";

export const metadata = {
  title: "Innovation programme for schools and colleges",
  description: "Register your school, college or university, invite students and track nominations for YGIC.",
  alternates: { canonical: "/institutions" },
};

const WORKFLOW = [["Submitted", "You register as the institution's nodal officer."], ["Under review", "OneGrasp checks the institution and your role."], ["Approved", "Your dashboard unlocks invite links, nominations and reports."]];

export default async function InstitutionsPage() {
  const faqs = await getFaqs("institutions");
  return (
    <>
      <PageHero crumbs="For institutions" photo={photo("ygic-736")} eyebrow="For schools, colleges and universities" title="The innovation kit for your institution" intro="One programme that takes your students from an idea to the YGIC stage and the Torchbearer Awards, with mentoring for those who want to keep building. Starting with schools and colleges in Andhra Pradesh and Telangana.">
        <RegisterButton audience="institution" variant="gold" />
      </PageHero>
      <JourneyStrip current="Institutions" />
      <Section>
        <div className="grid gap-10 lg:grid-cols-2">
          <div>
            <SectionHeading eyebrow="What the kit includes" title="Everything your institution needs" />
            <ul className="mt-6 space-y-3">
              {["An institution invite link and QR code for students", "Student self-registration linked to your institution", "Faculty coordinator access", "YGIC nominations and monthly event schedules", "Project submission tracking by department or class", "Participation certificates and a downloadable report", "Recognition at the Torchbearer Awards for winning projects", "Optional mentoring, a documentary reel and an Awardees Magazine (USA) feature"].map((x) => <li key={x} className="flex gap-2.5"><Check className="mt-1 size-4 shrink-0 text-accent-strong" aria-hidden />{x}</li>)}
            </ul>
          </div>
          <div>
            <SectionHeading title="How onboarding works" />
            <ol className="mt-6 space-y-3">{WORKFLOW.map(([t, d], i) => <li key={t} className="flex gap-4 rounded-md border border-border bg-white p-4"><span className="grid size-8 shrink-0 place-items-center rounded-full bg-primary text-sm font-semibold text-white">{i + 1}</span><div><p className="font-semibold">{t}</p><p className="text-sm text-muted-foreground">{d}</p></div></li>)}</ol>
            <div className="mt-6 space-y-3">{faqs.map((f) => <details key={f.id} className="rounded-md border border-border bg-white p-4"><summary className="cursor-pointer font-semibold">{f.question}</summary><p className="mt-2 text-sm text-muted-foreground">{f.answer}</p></details>)}</div>
          </div>
        </div>
      </Section>
    </>
  );
}
