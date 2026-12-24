import { ArrowRight, Building2, Check, Compass, Handshake, Landmark, Lightbulb, Presentation, Trophy, UserRound } from "lucide-react";
import { RegisterButton } from "@/components/registration/registration-modal";
import { ButtonLink } from "@/components/ui/button";
import type { ProgrammePackage } from "@/lib/data/public";
import { formatINR } from "@/lib/utils";

const STEPS = [
  ["Register", UserRound], ["Share Idea", Lightbulb], ["Present", Presentation], ["Get Recognised", Trophy], ["Move Forward", Handshake],
] as const;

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

        <div className="mt-10 rounded-2xl border border-border bg-white px-5 py-9 text-center">
          <p className="inline-block rounded-full border border-border-strong bg-surface-muted px-4 py-1 text-xs font-semibold text-primary">How it works</p>
          <h3 className="mt-4 text-2xl font-semibold text-primary sm:text-3xl">A straightforward path</h3>
          <p className="mt-2 text-muted-foreground">From registration to recognition, it&apos;s easy to get started.</p>
          {/* Vertical on phones, a connected row from the medium breakpoint. */}
          <ol className="mt-8 flex flex-col items-center gap-6 md:grid md:grid-cols-5 md:gap-0">
            {STEPS.map(([label, Icon], i) => (
              <li key={label} className="relative flex w-full flex-col items-center">
                {i > 0 && <span aria-hidden className="absolute right-[calc(50%+2.75rem)] top-8 hidden h-px w-[calc(100%-5.5rem)] bg-border-strong md:block" />}
                <span className="grid size-16 place-items-center rounded-full border border-border-strong bg-surface-muted text-primary"><Icon className="size-7" aria-hidden /></span>
                <span className="mt-3 text-sm font-semibold text-primary">{label}</span>
              </li>
            ))}
          </ol>
          <ButtonLink href="/ygic/how-it-works" className="mt-8 rounded-full px-6">Learn more <ArrowRight className="size-4" aria-hidden /></ButtonLink>
        </div>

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
        <p className="mt-6 text-sm text-muted-foreground">Selection, recognition, publication and investment are never guaranteed.</p>
      </div>
    </section>
  );
}
