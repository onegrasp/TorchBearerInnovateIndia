import { photo } from "@/lib/media";
import { PageHero, Section, SectionHeading, Disclaimer } from "@/components/marketing/blocks";
import { RegisterButton } from "@/components/registration/register-button";
import { ButtonLink } from "@/components/ui/button";
import { getViewer } from "@/lib/auth";

export const metadata = { title: "Discover your idea", alternates: { canonical: "/discover-your-idea" } };

const STEPS = [
  ["Discover your strengths", "A strengths and interests check to see where you'd thrive."],
  ["Explore sectors and problems", "Agriculture, health, education, climate and more, with real problems from each."],
  ["Attend orientation or training", "Short sessions on how innovators find and test ideas."],
  ["Identify a problem", "Pick one you care about and can reach the people who have it."],
  ["Generate solutions", "Brainstorm several ways to solve it."],
  ["Validate with a mentor", "Choose the strongest and test it with real users."],
  ["Develop a concept", "Shape it into a product or service."],
  ["Create a basic business model", "Who pays, who benefits, what it costs."],
  ["Prepare a pitch", "Tell the story in three minutes."],
  ["Submit to YGIC", "Or another suitable showcase."],
];

export default async function DiscoverPage() {
  const viewer = await getViewer();
  return (
    <>
      <PageHero crumbs="Find an idea" photo={photo("ygic-117")} tone="programme" eyebrow="Path B" title="I don't have an idea yet" intro="That's where most innovators start. Here's a path from curiosity to a pitch you can stand behind." />
      <Section>
        <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {STEPS.map(([t, d], i) => <li key={t} className="rounded-md border border-border bg-white p-4"><p className="text-xs font-semibold text-programme">Step {i + 1}</p><p className="mt-1 font-semibold text-primary">{t}</p><p className="mt-1 text-sm text-muted-foreground">{d}</p></li>)}
        </ol>
        <div className="mt-6 grid gap-8 lg:grid-cols-2 lg:items-center">
          <SectionHeading title="Want structured help along the way?" intro="The Torchbearer Programme is an optional, paid pathway with mentors, training, a psychometric assessment and more. You can also start on your own for free." />
          <div className="flex flex-wrap gap-3">
            {viewer ? <ButtonLink href="/dashboard/individual">Start in my dashboard</ButtonLink> : <RegisterButton audience="individual">Register</RegisterButton>}
            <ButtonLink href="/torchbearer-programme" variant="outline">About the programme</ButtonLink>
          </div>
        </div>
        <div className="mt-8"><Disclaimer>The discovery path is included in your registration. The programme is never required to take part in YGIC.</Disclaimer></div>
      </Section>
    </>
  );
}
