import { JourneyStrip } from "@/components/marketing/journey-strip";
import { photo } from "@/lib/media";
import Link from "next/link";
import { ArrowRight, Check, Info } from "lucide-react";
import { PageHero, Section, SectionHeading, Disclaimer, Figure } from "@/components/marketing/blocks";
import { RegisterButton } from "@/components/registration/register-button";
import { ButtonLink } from "@/components/ui/button";
import { getActivePackage, getFaqs } from "@/lib/data/public";
import { getViewer } from "@/lib/auth";
import { formatINR } from "@/lib/utils";

export const metadata = {
  title: "Torchbearer Programme: innovation training",
  description: "Optional paid training for students developing an idea: what it includes and how it works.",
  alternates: { canonical: "/torchbearer-programme" },
};

const JOURNEY = [
  ["Register", "Create an individual account and pay the registration fee."],
  ["Apply", "Tell us your goals and where you are today."],
  ["Orientation", "A short suitability conversation, so the programme fits you."],
  ["Recommendation", "You receive the exact inclusions, schedule and terms."],
  ["Enrol", "Review terms and pay, or use an approved sponsorship or scholarship."],
  ["Grow", "Your dashboard tracks every component and milestone."],
];

export default async function ProgrammePage() {
  const [pkg, faqs, viewer] = await Promise.all([getActivePackage(), getFaqs("programme"), getViewer()]);
  return (
    <>
      <PageHero crumbs="Torchbearer Programme" photo={photo("awards-stage")} tone="programme" eyebrow="Step 4 of the Torchbearer journey" title="Mentored development"
        intro="After YGIC, innovators who want to keep going get structured help: discovering their strengths, building a product or service, and getting ready to face investors.">
        <div className="flex flex-wrap gap-3">
          <ButtonLink href="#apply" variant="light">How to apply</ButtonLink>
          <ButtonLink href="#components" variant="light">What's included</ButtonLink>
        </div>
      </PageHero>
      <JourneyStrip current="Mentoring" />
      <Section>
        <div className="grid gap-10 lg:grid-cols-3">
          {[
            ["Students with no idea yet", "Discovery, strengths, problem exploration and entrepreneurship basics."],
            ["People with a rough idea", "Refine it with mentors, validate it with users, and build a business model."],
            ["YGIC participants", "Extra handholding after YGIC, when a recommendation says it would help."],
          ].map(([t, d]) => (
            <div key={t} className="border-t-2 border-programme pt-5"><p className="text-lg font-semibold text-primary">{t}</p><p className="mt-2 text-muted-foreground">{d}</p></div>
          ))}
        </div>
        <div className="mt-10"><Disclaimer>The programme is optional and separate from the registration fee. It is never required for YGIC, and not being selected at YGIC never creates a payment.</Disclaimer></div>
      </Section>
      {pkg && (
        <Section tone="white" id="components">
          <SectionHeading eyebrow="The package" title="Five components" intro="Values below are the advertised stated value of each component." />
          <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {pkg.package_components.map((c, i) => (
              <article key={c.code} className="flex flex-col rounded-card border border-border bg-background p-6">
                <div className="flex items-start justify-between gap-3">
                  <span className="grid size-9 place-items-center rounded-full bg-programme text-sm font-semibold text-white">{i + 1}</span>
                  <span className="text-right text-lg font-semibold tabular-nums text-programme">{formatINR(c.stated_value_paise)}</span>
                </div>
                <h3 className="mt-4 text-xl font-semibold text-primary">{c.name}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{c.summary}</p>
                <ul className="mt-4 space-y-2 text-sm">
                  {c.includes.map((x) => <li key={x} className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-programme" aria-hidden />{x}</li>)}
                </ul>
                {c.terms_note && <p className="mt-auto flex gap-2 pt-5 text-xs text-muted-foreground"><Info className="mt-0.5 size-3.5 shrink-0" aria-hidden />{c.terms_note}</p>}
              </article>
            ))}
            <article className="flex flex-col justify-between rounded-card bg-programme p-6 text-white">
              <div>
                <p className="text-sm text-white/80">Total stated value</p>
                <p className="text-2xl font-semibold line-through decoration-2 opacity-80">{formatINR(pkg.total_stated_value_paise)}</p>
                <p className="mt-6 text-sm text-white/80">Special programme fee</p>
                <p className="text-5xl font-semibold">{formatINR(pkg.fee_paise)}</p>
                <p className="text-sm text-white/80">per student</p>
              </div>
              <p className="mt-6 text-xs text-white/75">Taxes, duration, delivery mode and refund terms are confirmed in writing before you pay. Instalments, institution sponsorship and scholarships may be available per batch.</p>
            </article>
          </div>
        </Section>
      )}
      <Section tone="warm" id="magazine">
        <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div>
            <SectionHeading eyebrow="Programme benefit" title="A feature in Awardees Magazine, USA"
              intro="Programme participants can submit their innovation story to Awardees Magazine, published in the USA. Each submission goes through editorial review, author proof approval and publication." />
            <ul className="mt-6 grid gap-2 text-sm sm:grid-cols-2">
              {["Editorial scope and submission guidance", "Editorial review of your story", "Author proof approval before print", "Publication evidence, link or copy"].map((x) => <li key={x} className="border-l-2 border-programme pl-3 text-foreground">{x}</li>)}
            </ul>
            <p className="mt-5 text-xs text-muted-foreground">Paying for the programme does not guarantee editorial acceptance.</p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Figure photo={photo("awards-trophies")} />
            <Figure photo={photo("awards-honour")} />
          </div>
        </div>
      </Section>
      <Section id="apply">
        <SectionHeading eyebrow="How to join" title="From application to your first session" />
        <ol className="mt-6 grid gap-3 md:grid-cols-3 lg:grid-cols-6">
          {JOURNEY.map(([t, d], i) => (
            <li key={t} className="rounded-md border border-border bg-white p-4"><p className="text-xs font-semibold text-programme">Step {i + 1}</p><p className="mt-1 font-semibold text-primary">{t}</p><p className="mt-1 text-sm text-muted-foreground">{d}</p></li>
          ))}
        </ol>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          {viewer ? <ButtonLink href="/dashboard/individual/programme" variant="programme">Apply from my dashboard <ArrowRight className="size-4" aria-hidden /></ButtonLink>
            : <RegisterButton audience="individual" variant="programme">Register to apply</RegisterButton>}
          <p className="text-sm text-muted-foreground">Payment is made from your dashboard after you accept the terms.</p>
        </div>
      </Section>
      <Section tone="white">
        <SectionHeading title="Questions about the programme" />
        <div className="mt-8 grid gap-3 lg:grid-cols-2">
          {faqs.map((f) => (
            <details key={f.id} className="rounded-md border border-border bg-background p-5"><summary className="cursor-pointer font-semibold text-primary">{f.question}</summary><p className="mt-3 text-sm leading-relaxed text-muted-foreground">{f.answer}</p></details>
          ))}
        </div>
        <p className="mt-6 text-sm text-muted-foreground">Read the <Link href="/refund-policy" className="font-semibold text-primary underline">refund and cancellation policy</Link> and <Link href="/terms" className="font-semibold text-primary underline">terms</Link>.</p>
      </Section>
    </>
  );
}
