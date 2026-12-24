import { PageHero, Section } from "./blocks";
import { Notice } from "@/components/ui/card";

export function PolicyPage({ eyebrow, title, sections }: { eyebrow: string; title: string; sections: { h: string; p: string[] }[] }) {
  return (
    <>
      <PageHero eyebrow={eyebrow} title={title} />
      <Section>
        <div className="mx-auto max-w-3xl space-y-8">
          <Notice tone="warning" title="Draft for legal review">This text is a working draft. OneGrasp will publish the final version after review of Indian data protection, child-data, consumer, payment and tax obligations.</Notice>
          {sections.map((s) => (
            <section key={s.h}>
              <h2 className="text-xl font-semibold text-primary">{s.h}</h2>
              {s.p.map((t) => <p key={t} className="mt-3 leading-relaxed text-muted-foreground">{t}</p>)}
            </section>
          ))}
        </div>
      </Section>
    </>
  );
}
