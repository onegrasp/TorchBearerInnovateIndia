import { JourneyStrip } from "@/components/marketing/journey-strip";
import { photo } from "@/lib/media";
import { ArrowRight, BadgeCheck, Handshake, Presentation, Users } from "lucide-react";
import { PageHero, Section, SectionHeading, Disclaimer, Figure } from "@/components/marketing/blocks";
import { PhotoGrid } from "@/components/media/gallery";
import { YGIC_2026, YGIC_PHOTOS } from "@/lib/media";
import { formatINR } from "@/lib/utils";
import { RegisterButton } from "@/components/registration/registration-modal";
import { ButtonLink } from "@/components/ui/button";
import { getFaqs, getPublicEvents, getRubric } from "@/lib/data/public";
import { formatDate } from "@/lib/utils";
import Link from "next/link";

export const metadata = {
  title: "YGIC: Youth Global Innovation Championship",
  description: "The innovation competition where students present ideas to a jury and investors. Results, rules and registration.",
  alternates: { canonical: "/ygic" },
};

export default async function YgicPage() {
  const [events, rubric, faqs] = await Promise.all([getPublicEvents(), getRubric(), getFaqs("ygic")]);
  const ygic = events.filter((e) => e.is_ygic);
  return (
    <>
      <PageHero crumbs="YGIC" photo={photo("ygic-378")} eyebrow="Step 2 of the Torchbearer journey" title={<>YGIC: Youth Global Innovation <span className="text-accent">Championship</span></>}
        intro="Where students share their ideas with a jury, investors and partners. The best are recognised on stage.">
        <div className="flex flex-wrap gap-3"><RegisterButton audience="individual" variant="gold">Register to submit an idea</RegisterButton><ButtonLink href="/ygic/how-it-works" variant="light">Rules, stages and eligibility</ButtonLink></div>
      </PageHero>
      <JourneyStrip current="YGIC" />
      <Section>
        <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
          <div>
            <SectionHeading eyebrow="The journey" title="Present. Connect. Grow." />
            <ul className="mt-8 space-y-5">
              {[
                [Presentation, "Present innovative ideas at YGIC", "Pitch on stage after screening and evaluation."],
                [Handshake, "Connect to investors", "Verified investors can ask for an introduction; you choose whether to accept."],
                [BadgeCheck, "Explore scholarships", "Where confirmed partners offer them, with published rules."],
                [Users, "Build partnerships", "With industry, institutions and academic partners."],
              ].map(([Icon, t, d]) => {
                const I = Icon as typeof Presentation;
                return <li key={t as string} className="flex gap-4"><span className="grid size-11 shrink-0 place-items-center bg-accent-soft text-accent-strong"><I className="size-5" aria-hidden /></span><div><p className="font-semibold text-primary">{t as string}</p><p className="text-sm text-muted-foreground">{d as string}</p></div></li>;
              })}
            </ul>
          </div>
          <Figure photo={photo("ygic-073")} />
        </div>
      </Section>
      <Section tone="warm" id="results">
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <SectionHeading eyebrow="Previous edition" title={`${YGIC_2026.name} results`} intro={`Held on ${YGIC_2026.date} at ${YGIC_2026.venue}, organised by ${YGIC_2026.partners}.`} />
            <table className="mt-8 w-full border border-border bg-white text-sm">
              <thead className="bg-surface-muted text-left text-xs uppercase tracking-wider text-subtle-foreground"><tr><th className="px-4 py-2.5 font-semibold">Position</th><th className="px-4 py-2.5 text-right font-semibold">Cash prize</th></tr></thead>
              <tbody className="divide-y divide-border">
                {YGIC_2026.prizes.map((p) => <tr key={p.place}><td className="px-4 py-3 font-semibold text-primary">{p.place}</td><td className="serif px-4 py-3 text-right text-lg font-semibold num">{formatINR(p.amount)}</td></tr>)}
              </tbody>
            </table>
            <p className="mt-3 text-xs text-muted-foreground">Prizes were presented with trophies and certificates of merit. Winners&apos; names are published with their consent.</p>
          </div>
          <PhotoGrid photos={YGIC_PHOTOS.slice(0, 6)} columns={3} meta={`${YGIC_2026.name} · ${YGIC_2026.date}`} />
        </div>
      </Section>
      <Section tone="white">
        <div className="grid gap-10 lg:grid-cols-2">
          <div>
            <SectionHeading eyebrow="Upcoming championships" title="YGIC dates" />
            <ul className="mt-6 space-y-3">
              {ygic.length ? ygic.map((e) => (
                <li key={e.id}><Link href={`/events/${e.slug}`} className="flex items-center justify-between rounded-md border border-border bg-background px-5 py-4 hover:border-primary"><span><span className="block font-semibold text-primary">{e.name}</span><span className="text-sm text-muted-foreground">{formatDate(e.starts_at)} · {e.venue_name ?? "Venue to be confirmed"}</span></span><ArrowRight className="size-4" aria-hidden /></Link></li>
              )) : <li className="text-muted-foreground">The 2027 championship dates will be published here once confirmed.</li>}
            </ul>
          </div>
          <div>
            <SectionHeading eyebrow="Judging" title="What judges look at" intro="Suggested starting weights. The YGIC team adjusts them by age and project stage." />
            <ul className="mt-6 space-y-3">
              {rubric.map((r) => (
                <li key={r.name}>
                  <div className="flex justify-between text-sm"><span><span className="font-semibold">{r.name}</span> <span className="text-muted-foreground">— {r.description}</span></span><span className="font-semibold tabular-nums text-accent-strong">{r.weight_pct}%</span></div>
                  <div className="mt-1.5 h-1.5 rounded-full bg-surface-muted"><div className="h-1.5 rounded-full bg-accent" style={{ width: `${r.weight_pct * 5}%` }} /></div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Section>
      <Section>
        <SectionHeading title="Common questions" />
        <div className="mt-6 grid gap-3 lg:grid-cols-3">
          {faqs.map((f) => <details key={f.id} className="rounded-md border border-border bg-white p-5" open><summary className="cursor-pointer font-semibold text-primary">{f.question}</summary><p className="mt-3 text-sm text-muted-foreground">{f.answer}</p></details>)}
        </div>
        <div className="mt-8"><Disclaimer>Outcomes depend on evaluation, partner interest, eligibility and due diligence. None is guaranteed. Every participant who is not selected receives feedback and, where it would help, an optional development recommendation.</Disclaimer></div>
      </Section>
    </>
  );
}
