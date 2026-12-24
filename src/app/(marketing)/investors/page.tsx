import { photo } from "@/lib/media";
import { Check, Lock } from "lucide-react";
import { PageHero, Section, SectionHeading, Disclaimer } from "@/components/marketing/blocks";
import { RegisterButton } from "@/components/registration/registration-modal";
import { INVESTOR_CATEGORIES } from "@/lib/content";
import { getFaqs } from "@/lib/data/public";

export const metadata = {
  title: "Discover student innovations: for investors",
  description: "Verified investors and companies review screened projects and request introductions to innovators.",
  alternates: { canonical: "/investors" },
};

const PIPELINE = ["Discovered", "Saved", "Introduction requested", "Meeting requested", "Meeting completed", "Due diligence", "Discussion", "Closed or not proceeding"];

export default async function InvestorsPage() {
  const faqs = await getFaqs("investors");
  return (
    <>
      <PageHero crumbs="For investors" photo={photo("ygic-028")} eyebrow="For investors and companies" title="Find screened ideas. Meet the teams, with their consent." intro="Discover innovations from schools, colleges, researchers and professionals across India, starting with Andhra Pradesh and Telangana.">
        <RegisterButton audience="investor" variant="gold" />
      </PageHero>
      <Section>
        <div className="grid gap-10 lg:grid-cols-2">
          <div>
            <SectionHeading title="Who registers" />
            <ul className="mt-6 grid gap-2 sm:grid-cols-2">{INVESTOR_CATEGORIES.map((c) => <li key={c.value} className="rounded-md border border-border bg-white px-3 py-2.5 text-sm font-semibold">{c.label}</li>)}</ul>
            <SectionHeading title="Your pipeline" className="mt-10" />
            <ol className="mt-6 flex flex-wrap gap-2">{PIPELINE.map((p, i) => <li key={p} className="rounded-full border border-border bg-white px-3 py-1.5 text-sm"><span className="font-semibold text-accent-strong">{i + 1}</span> {p}</li>)}</ol>
          </div>
          <div className="space-y-6">
            <div className="rounded-card bg-primary p-6 text-white">
              <Lock className="size-6 text-accent" aria-hidden />
              <p className="mt-3 text-lg font-semibold">Confidential by design</p>
              <ul className="mt-3 space-y-2 text-sm text-white/80">
                {["We verify your organisation before you see any project", "You see screened projects whose innovators opted in", "Team identities and pitch decks are shared only after the innovator accepts", "No access to minors' personal details", "Your investment range stays private"].map((x) => <li key={x} className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden />{x}</li>)}
              </ul>
            </div>
            {faqs.map((f) => <details key={f.id} className="rounded-md border border-border bg-white p-4" open><summary className="cursor-pointer font-semibold">{f.question}</summary><p className="mt-2 text-sm text-muted-foreground">{f.answer}</p></details>)}
            <Disclaimer>An expression of interest is not an investment commitment, and no innovator is promised funding.</Disclaimer>
          </div>
        </div>
      </Section>
    </>
  );
}
