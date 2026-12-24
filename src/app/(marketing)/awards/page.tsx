import { JourneyStrip } from "@/components/marketing/journey-strip";
import Link from "next/link";
import { Award, Quote } from "lucide-react";
import { PageHero, Section, SectionHeading, Disclaimer } from "@/components/marketing/blocks";
import { PhotoGrid } from "@/components/media/gallery";
import { VideoCard, VideoPlayer } from "@/components/media/video";
import { PressWall } from "@/components/media/press";
import { ButtonLink } from "@/components/ui/button";
import { AWARDS_2026, AWARDS_PHOTOS, PRESS, VIDEOS } from "@/lib/media";

export const metadata = {
  title: "Student innovation projects recognised in 2026",
  description: "Five student innovation projects recognised at DPS Miyapur, Hyderabad, with photos and project domains.",
  alternates: { canonical: "/awards" },
};

export default function AwardsPage() {
  return (
    <>
      <PageHero photo={AWARDS_PHOTOS[0]} crumbs="Recognition" eyebrow="Step 3 of the Torchbearer journey" title="Recognised projects"
        intro="Ideas are shared at YGIC. The most impactful are recognised here, judged by a jury against published criteria." />
      <JourneyStrip current="Recognition" />

      <Section tone="white">
        <div className="grid gap-8 lg:grid-cols-[1fr_1fr]">
          <div>
            <SectionHeading eyebrow="Edition 2026" title="Torchbearer 2026" />
            <dl className="mt-8 divide-y divide-border border-y border-border text-sm">
              {[["Date", AWARDS_2026.date], ["Venue", AWARDS_2026.venue], ["Held by", "OneGrasp, in association with DPS Miyapur"], ["Chief guest", AWARDS_2026.chiefGuest]].map(([k, v]) => (
                <div key={k} className="grid grid-cols-[120px_1fr] gap-4 py-3.5"><dt className="font-semibold text-subtle-foreground">{k}</dt><dd className="text-foreground">{v}</dd></div>
              ))}
            </dl>
            <h3 className="mt-10 font-semibold text-primary">The five recognised projects</h3>
            <table className="mt-3 w-full border border-border text-sm">
              <thead className="bg-surface-muted text-left text-xs uppercase tracking-wider text-subtle-foreground"><tr><th className="px-4 py-2.5 font-semibold">#</th><th className="px-4 py-2.5 font-semibold">Project</th><th className="px-4 py-2.5 font-semibold">Domain</th></tr></thead>
              <tbody className="divide-y divide-border">
                {AWARDS_2026.projects.map((p, i) => <tr key={p.name}><td className="px-4 py-3 text-subtle-foreground num">{i + 1}</td><td className="px-4 py-3 font-semibold text-primary">{p.name}</td><td className="px-4 py-3 text-muted-foreground">{p.domain}</td></tr>)}
              </tbody>
            </table>
          </div>
          <div>
            <VideoPlayer video={VIDEOS.trailer} priority />
            <p className="mt-3 text-sm text-muted-foreground"><span className="font-semibold text-primary">{VIDEOS.trailer.title}</span> · {VIDEOS.trailer.label}</p>
            <figure className="mt-8 border-l-[3px] border-accent bg-surface-warm p-6">
              <Quote className="size-6 text-accent" aria-hidden />
              <blockquote className="serif mt-2 text-2xl leading-snug text-primary">Education is not just about marks; creativity must be encouraged.</blockquote>
              <figcaption className="mt-3 text-sm text-muted-foreground"><span className="font-semibold text-foreground">Jayesh Ranjan</span>, Special Chief Secretary, Government of Telangana, as reported in the press on 6 December 2026</figcaption>
            </figure>
          </div>
        </div>
      </Section>

      <Section>
        <SectionHeading eyebrow="Ceremony" title="Photographs" />
        <PhotoGrid photos={AWARDS_PHOTOS} meta={`${AWARDS_2026.name} · ${AWARDS_2026.venue}`} className="mt-10" />
      </Section>

      <Section tone="white">
        <SectionHeading eyebrow="Films" title="DPS – The Torchbearer series" intro="One film for each of the five winning projects, and the full documentary." />
        <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[VIDEOS.documentary, ...VIDEOS.episodes].map((v) => <VideoCard key={v.id} video={v} />)}
        </div>
      </Section>

      <Section>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading eyebrow="Press" title="As reported" />
          <ButtonLink href="/media#press" variant="outline">Full press register</ButtonLink>
        </div>
        <PressWall items={PRESS} limit={4} className="mt-10" />
      </Section>

      <Section tone="white">
        <div className="grid gap-10 lg:grid-cols-2">
          <div>
            <SectionHeading eyebrow="Process" title="How projects are chosen" />
            <ul className="mt-6 space-y-3 text-muted-foreground">
              {["Only projects presented through OneGrasp programmes, including YGIC, are considered.", "The jury applies published criteria for each category.", "Jurors declare conflicts of interest and step aside where needed.", "The final decision and its reasons are recorded."].map((x, i) => (
                <li key={x} className="grid grid-cols-[28px_1fr] gap-2"><span className="serif font-semibold text-accent-strong num">{i + 1}.</span>{x}</li>
              ))}
            </ul>
            <div className="mt-6"><Disclaimer>Recognition is never guaranteed and cannot be bought.</Disclaimer></div>
          </div>
          <div className="self-start border border-border bg-surface-muted p-7">
            <Award className="size-7 text-accent-strong" aria-hidden />
            <p className="serif mt-3 text-2xl font-semibold text-primary">Every certificate can be verified</p>
            <p className="mt-2 text-muted-foreground">Each certificate carries a unique ID. Anyone can check it online.</p>
            <Link href="/verify" className="mt-5 inline-block font-semibold text-primary underline">Verify a certificate</Link>
          </div>
        </div>
      </Section>
    </>
  );
}
