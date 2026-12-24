import { PageHero, Section, SectionHeading } from "@/components/marketing/blocks";
import { OnlineCoverage } from "@/components/marketing/online-coverage";
import { PhotoGrid } from "@/components/media/gallery";
import { VideoCard, VideoPlayer } from "@/components/media/video";
import { PressTable, PressWall } from "@/components/media/press";
import { getPublicMedia } from "@/lib/data/public";
import { AWARDS_2026, AWARDS_PHOTOS, PRESS, VIDEOS, YGIC_2026, YGIC_PHOTOS, photo } from "@/lib/media";

export const metadata = {
  title: "YGIC photos, films and press coverage",
  description: "Photos, documentary films, newspaper clippings and online press releases from Torchbearer Innovate India.",
  alternates: { canonical: "/media" },
};

const NAV = [["#photos", "Photo gallery"], ["#films", "Films"], ["#press", "Press coverage"]];

export default async function MediaPage() {
  const uploads = await getPublicMedia();
  return (
    <>
      <PageHero photo={photo("ygic-652")} crumbs="Media" eyebrow="Media centre" title="Photos, films and press coverage"
        intro="The official record of YGIC, Torchbearer Innovate India and OneGrasp events." />
      <nav aria-label="On this page" className="sticky top-[72px] z-30 border-b border-border bg-white lg:top-[112px]">
        <div className="container-page flex gap-6 overflow-x-auto text-sm font-medium">
          {NAV.map(([h, l]) => <a key={h} href={h} className="whitespace-nowrap border-b-2 border-transparent py-3.5 text-foreground/80 hover:border-accent hover:text-primary">{l}</a>)}
        </div>
      </nav>

      <Section tone="white" id="photos">
        <SectionHeading eyebrow="Photo gallery" title={`${YGIC_2026.name}, Kadapa`} intro={`${YGIC_2026.date} · ${YGIC_2026.venue} · ${YGIC_2026.partners}`} />
        <PhotoGrid photos={YGIC_PHOTOS} meta={`${YGIC_2026.name} · ${YGIC_2026.date}`} className="mt-10" />
        <SectionHeading title={`${AWARDS_2026.name}, Hyderabad`} intro={`${AWARDS_2026.date} · ${AWARDS_2026.venue}`} className="mt-10" />
        <PhotoGrid photos={AWARDS_PHOTOS} meta={`${AWARDS_2026.name} · ${AWARDS_2026.date}`} className="mt-10" />
        {uploads.length > 0 && (
          <>
            <SectionHeading title="More from our events" className="mt-10" />
            <ul className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
              {uploads.map((m) => (
                <li key={m.id}>
                  {m.media_type === "video"
                    ? <video controls preload="none" poster={m.thumbnail_url ?? undefined} className="aspect-square w-full bg-primary object-cover"><source src={m.url} type="video/mp4" /></video>
                    // eslint-disable-next-line @next/next/no-img-element
                    : <img src={m.thumbnail_url ?? m.url} alt={m.alt_text} loading="lazy" className="aspect-square w-full object-cover" />}
                  <p className="mt-2 border-l-2 border-accent pl-2.5 text-[0.82rem] font-medium">{m.title}</p>
                </li>
              ))}
            </ul>
          </>
        )}
      </Section>

      <Section id="films">
        <SectionHeading eyebrow="Films" title="DPS – The Torchbearer" intro="Five projects, one vision. The trailer, the teaser, the full documentary and one film for each winning project." />
        <div className="mt-6 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
          <VideoPlayer video={VIDEOS.documentary} />
          <div className="grid gap-6"><VideoCard video={VIDEOS.trailer} /><VideoCard video={VIDEOS.teaser} /></div>
        </div>
        <ul className="mt-6 grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-5">
          {VIDEOS.episodes.map((v) => <li key={v.id}><VideoCard video={v} /></li>)}
        </ul>
      </Section>

      <Section tone="white" id="press">
        <SectionHeading eyebrow="Press coverage" title="In the news" intro="Newspaper coverage of Torchbearer 2026. Select any clipping to read it in full." />
        <PressWall items={PRESS} className="mt-10" />
        <h3 className="serif mt-10 text-2xl font-semibold text-primary">Press register</h3>
        <p className="mt-1 text-sm text-muted-foreground">Every published report, with date, edition and page.</p>
        <div className="mt-6"><PressTable items={PRESS} /></div>
        <OnlineCoverage className="mt-10" />
      </Section>
    </>
  );
}
