import { photo } from "@/lib/media";
import { PageHero, Section, SectionHeading, Figure } from "@/components/marketing/blocks";

export const metadata = {
  title: "About Torchbearer Innovate India by OneGrasp",
  description: "The OneGrasp initiative that connects student innovators, institutions and investors in India.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <>
      <PageHero crumbs="About" photo={photo("ygic-369")} eyebrow="About" title="One programme, from an idea to the stage." intro="Torchbearer Innovate India is OneGrasp's innovation programme for schools and colleges. Ideas are shared at YGIC, the Youth Global Innovation Championship, and mentors help innovators keep building." />
      <Section>
        <div className="grid gap-8 lg:grid-cols-2">
          <div className="space-y-8">
            <div><SectionHeading title="Mission" /><p className="mt-3 text-lg text-muted-foreground">Help people across India turn ideas into products and services that matter, by connecting them with the right stage, mentors, institutions and investors.</p></div>
            <div><SectionHeading title="Vision" /><p className="mt-3 text-lg text-muted-foreground">A country where any student, researcher or professional with an idea has a clear path to build it.</p></div>
            <div><SectionHeading title="OneGrasp's role" /><p className="mt-3 text-lg text-muted-foreground">OneGrasp, based in Hyderabad and the USA, runs the platform: verifying users, running events, organising evaluation, recognising standout projects, running mentored development and connecting innovators with investors and partners.</p></div>
          </div>
          <div className="space-y-4">
            <Figure photo={photo("ygic-368")} />
            <div className="rounded-card border border-border bg-white p-6">
              <p className="eyebrow text-accent-strong">How it fits together</p>
              <ol className="mt-4 space-y-3 text-base font-medium text-primary">
                <li>1. Institutions register and bring their students.</li>
                <li>2. Students share their ideas at YGIC.</li>
                <li>3. The best are recognised.</li>
                <li>4. Mentoring helps innovators build what they presented.</li>
              </ol>
            </div>
          </div>
        </div>
      </Section>
    </>
  );
}
