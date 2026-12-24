import Link from "next/link";
import { ArrowRight, Building2, Check, Compass, Landmark, Lightbulb } from "lucide-react";
import { RegisterButton } from "@/components/registration/registration-modal";
import { ButtonLink } from "@/components/ui/button";
import type { ProgrammePackage } from "@/lib/data/public";
import { formatINR } from "@/lib/utils";

const STEPS = [
  ["Register", "Create a free account as an individual, institution or investor."],
  ["Get your idea ready", "Submit the idea you have, or train with us first to find one."],
  ["Present at YGIC", "Your project is screened, presented on stage and scored by a jury."],
  ["Get recognised", "Standout projects are honoured with the Torchbearer Awards."],
  ["Take it forward", "Investors can ask for an introduction. You decide whether to accept."],
];

const card = "flex flex-col rounded-md border border-border bg-white p-5";
const icon = "grid size-11 place-items-center rounded-md bg-primary text-accent";

/** Plain-language introduction for first-time visitors: what this is, where to start and what happens. */
export function HowItWorks({ pkg }: { pkg: ProgrammePackage | null }) {
  const fee = pkg ? formatINR(pkg.fee_paise) : "Paid";
  const starts = [
    { icon: Lightbulb, title: "I have an idea", text: "Submit it to the Youth Global Innovation Championship (YGIC). You don't need to buy any programme.",
      action: <RegisterButton audience="individual" className="w-full">Apply to YGIC</RegisterButton> },
    { icon: Compass, title: "I don't have an idea yet", text: `Train with us first through the Torchbearer Programme (${fee}), then take your idea to YGIC.`,
      action: <ButtonLink href="/torchbearer-programme" variant="outline" className="w-full">See the training</ButtonLink> },
    { icon: Building2, title: "I represent an institution", text: "Bring YGIC to your school, college or university and nominate your students.",
      action: <RegisterButton audience="institution" variant="outline" className="w-full">Host YGIC</RegisterButton> },
    { icon: Landmark, title: "I want to invest", text: "Discover screened projects and ask to meet the innovators behind them.",
      action: <RegisterButton audience="investor" variant="outline" className="w-full">Join as investor</RegisterButton> },
  ];
  const benefits = [
    { title: "Through YGIC", items: ["Present your idea on stage", "Feedback from a jury", "Torchbearer Awards for standout projects", "Introductions to investors"] },
    { title: pkg ? `With the Torchbearer Programme (${fee}, optional)` : "With the Torchbearer Programme (optional)",
      items: pkg?.package_components.map((c) => c.name) ?? ["Training and mentoring", "Documentary reel", "Awardees Magazine (USA) feature"] },
  ];

  return (
    <section id="how-it-works" aria-labelledby="how-title" className="scroll-mt-28 border-b border-border bg-surface-muted py-12">
      <div className="container-page">
        <div className="mx-auto max-w-3xl text-center">
          <h2 id="how-title" className="text-2xl font-semibold text-primary sm:text-3xl">What is Torchbearer Innovate India?</h2>
          <p className="mt-3 text-muted-foreground">It is OneGrasp&apos;s platform for taking an idea forward. You present it at the Youth Global Innovation Championship (YGIC), the best projects are honoured, and investors can connect with you.</p>
        </div>

        <h3 className="mt-10 text-lg font-semibold text-primary">Where do you start?</h3>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {starts.map((s) => (
            <div key={s.title} className={card}>
              <span className={icon}><s.icon className="size-5" aria-hidden /></span>
              <h4 className="mt-4 font-semibold text-primary">{s.title}</h4>
              <p className="mb-5 mt-2 text-sm text-muted-foreground">{s.text}</p>
              <div className="mt-auto">{s.action}</div>
            </div>
          ))}
        </div>

        <h3 className="mt-10 text-lg font-semibold text-primary">How it works</h3>
        <ol className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {STEPS.map(([t, d], i) => (
            <li key={t} className="rounded-md border border-border border-t-[3px] border-t-accent bg-white p-4">
              <span className="text-xs font-semibold text-accent-strong">Step {i + 1}</span>
              <p className="mt-1 font-semibold text-primary">{t}</p>
              <p className="mt-1 text-sm text-muted-foreground">{d}</p>
            </li>
          ))}
        </ol>

        <h3 className="mt-10 text-lg font-semibold text-primary">What you get</h3>
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          {benefits.map((b) => (
            <div key={b.title} className={card}>
              <h4 className="font-semibold text-primary">{b.title}</h4>
              <ul className="mt-3 space-y-2 text-sm">
                {b.items.map((x) => <li key={x} className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-accent-strong" aria-hidden />{x}</li>)}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-sm">
          <p className="text-muted-foreground">Selection, recognition, publication and investment are never guaranteed.</p>
          <Link href="/ygic/how-it-works" className="inline-flex items-center gap-1 font-semibold text-primary hover:underline">Full application process <ArrowRight className="size-4" aria-hidden /></Link>
        </div>
      </div>
    </section>
  );
}
