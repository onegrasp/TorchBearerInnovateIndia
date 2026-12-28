import { photo } from "@/lib/media";
import { Check } from "lucide-react";
import { PageHero, Section, SectionHeading } from "@/components/marketing/blocks";
import { RegisterButton } from "@/components/registration/register-button";
import { ButtonLink } from "@/components/ui/button";
import { getViewer } from "@/lib/auth";

export const metadata = { title: "I have an idea", alternates: { canonical: "/have-an-idea" } };

const STEPS = ["Create your project", "Choose product or service", "Describe the problem and your proposed solution", "Choose the sector",
  "Select the stage: concept, research, prototype, MVP, pilot or market-ready", "Explain who it's for and the impact", "Say what support you need",
  "Add documents or a demo link", "Choose who can see it", "Submit for screening"];

export default async function HaveAnIdea() {
  const viewer = await getViewer();
  return (
    <>
      <PageHero crumbs="I have an idea" photo={photo("ygic-054")} eyebrow="Path A" title="I have an idea" intro="Turn it into a YGIC submission in ten short steps. You can save a draft and come back any time." />
      <Section>
        <div className="grid gap-8 lg:grid-cols-2">
          <ol className="space-y-3">
            {STEPS.map((s, i) => <li key={s} className="flex gap-4 rounded-md border border-border bg-white p-4"><span className="grid size-8 shrink-0 place-items-center rounded-full bg-accent-soft text-sm font-semibold text-accent-strong">{i + 1}</span><span className="pt-1 font-medium">{s}</span></li>)}
          </ol>
          <div className="space-y-6">
            <SectionHeading title="Before you start" />
            <ul className="space-y-3 text-muted-foreground">
              {["A clear problem statement matters more than a polished prototype.", "Your project is private until you submit it, and stays private from investors unless you opt in.", "School students need a parent or guardian's consent before submitting.", "Teams can add members to one shared project."].map((x) => <li key={x} className="flex gap-2.5"><Check className="mt-1 size-4 shrink-0 text-accent-strong" aria-hidden />{x}</li>)}
            </ul>
            {viewer ? <ButtonLink href="/dashboard/individual/projects/new">Create my project</ButtonLink> : <RegisterButton audience="individual">Register to submit an idea</RegisterButton>}
          </div>
        </div>
      </Section>
    </>
  );
}
