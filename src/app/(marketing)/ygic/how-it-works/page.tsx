import { JourneyStrip } from "@/components/marketing/journey-strip";
import { photo } from "@/lib/media";
import { PageHero, Section, SectionHeading, Disclaimer } from "@/components/marketing/blocks";
import { RegisterButton } from "@/components/registration/registration-modal";

export const metadata = {
  title: "YGIC application process and eligibility",
  description: "Who can apply to YGIC, the project stages and how judging works.",
  alternates: { canonical: "/ygic/how-it-works" },
};

const STAGES = [
  ["Draft", "Create your project in your dashboard. Only you can see it."],
  ["Submitted", "You submit it for screening. Content is locked unless we ask you to clarify."],
  ["Screening", "The YGIC team checks eligibility and completeness."],
  ["Needs clarification", "If something is unclear, we ask and reopen your project for edits."],
  ["Eligible", "Your project enters evaluation. Judges declare any conflict of interest first."],
  ["Shortlisted", "Selected projects are invited to present."],
  ["Presentation scheduled", "You get your slot, time and format."],
  ["Presented", "You pitch to judges, investors and partners."],
  ["Award decision", "The jury considers awards against published criteria."],
  ["Closed", "Feedback is released to everyone."],
];

export default function HowItWorks() {
  return (
    <>
      <PageHero crumbs="YGIC / Application process" photo={photo("ygic-177")} eyebrow="YGIC" title="Application process" intro="How to apply, stages, eligibility and the rules that keep judging fair." />
      <JourneyStrip current="YGIC" />
      <Section>
        <div className="grid gap-8 lg:grid-cols-[1fr_1fr]">
          <div>
            <SectionHeading title="Project stages" />
            <ol className="mt-6 space-y-0">
              {STAGES.map(([t, d], i) => (
                <li key={t} className="relative flex gap-4 pb-6 last:pb-0">
                  {i < STAGES.length - 1 && <span aria-hidden className="absolute left-[15px] top-8 h-full w-px bg-border-strong" />}
                  <span className="relative z-10 grid size-8 shrink-0 place-items-center rounded-full bg-primary text-xs font-semibold text-white">{i + 1}</span>
                  <div><p className="font-semibold text-primary">{t}</p><p className="text-sm text-muted-foreground">{d}</p></div>
                </li>
              ))}
            </ol>
          </div>
          <div className="space-y-8">
            <div><SectionHeading title="Eligibility" />
              <ul className="mt-4 list-disc space-y-2 pl-5 text-muted-foreground">
                <li>School students (Classes 6–12) with a parent or guardian's consent, plus ITI, diploma and college students.</li>
                <li>Graduates, aspiring and women entrepreneurs, PhD scholars, researchers, academicians and faculty.</li>
                <li>Working professionals and government employees, in their own categories.</li>
                <li>Individuals or teams. A prototype is optional; a clear idea is enough to start.</li>
                <li>Schools and colleges can nominate students through their institution dashboard.</li>
              </ul>
            </div>
            <div><SectionHeading title="Fair judging" />
              <ul className="mt-4 list-disc space-y-2 pl-5 text-muted-foreground">
                <li>Several judges score each project against a configurable rubric.</li>
                <li>Judges declare conflicts of interest before scoring; conflicted judges cannot score.</li>
                <li>Scores are moderated, and the final decision and its history are recorded.</li>
                <li>Expectations are adjusted by age and stage, so a school concept is not judged like a startup.</li>
              </ul>
            </div>
            <div><SectionHeading title="Your privacy" />
              <p className="mt-4 text-muted-foreground">Your project stays private by default. You decide whether verified investors may see a summary, and team details are shared only when you accept an introduction.</p>
            </div>
            <Disclaimer>Funding, scholarships, partnerships, awards and prototype support are never guaranteed.</Disclaimer>
            <RegisterButton audience="individual">Register to take part</RegisterButton>
          </div>
        </div>
      </Section>
    </>
  );
}
