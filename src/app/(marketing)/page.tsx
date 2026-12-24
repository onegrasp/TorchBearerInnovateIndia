import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CalendarDays, Check, ChevronRight, Quote } from "lucide-react";
import { Panel, Section, SectionHeading } from "@/components/marketing/blocks";
import { HeroSlider, type Slide } from "@/components/marketing/hero-slider";
import { HeroAudienceButtons } from "@/components/marketing/hero-audience";
import { NewsTicker } from "@/components/marketing/news-ticker";
import { AtAGlance } from "@/components/marketing/at-a-glance";
import { ButtonLink } from "@/components/ui/button";
import { PhotoMarquee } from "@/components/media/marquee";
import { VideoCard, VideoPlayer } from "@/components/media/video";
import { PressWall } from "@/components/media/press";
import { PhotoGrid } from "@/components/media/gallery";
import { getActivePackage, getAnnouncement, getPublicEvents } from "@/lib/data/public";
import { EVENT_TYPES, WHO_CAN_PARTICIPATE, labelOf } from "@/lib/content";
import { AWARDS_2026, AWARDS_PHOTOS, PRESS, VIDEOS, YGIC_2026, YGIC_PHOTOS, photo } from "@/lib/media";
import { formatDate, formatINR } from "@/lib/utils";

const SLIDES: Slide[] = [
  { photo: photo("ygic-568"), title: "Your ideas can shape India's future", text: "Students share their ideas at YGIC, the best are honoured at the Torchbearer Awards, and mentors help them build what they presented.", href: "/institutions", cta: "How the programme works" },
  { photo: photo("ygic-652"), title: "YGIC 2026 winners announced in Kadapa", text: `${YGIC_2026.date} at ${YGIC_2026.venue}, organised by ${YGIC_2026.partners}.`, href: "/ygic#results", cta: "See the results" },
  { photo: photo("awards-stage"), title: "Torchbearer Awards 2026", text: `Five student innovation projects honoured on ${AWARDS_2026.date} at DPS Miyapur, Hyderabad.`, href: "/awards", cta: "Meet the winners", position: "center 35%" },
  { photo: photo("ygic-177"), title: "Judged by experts, project by project", text: "Every idea is screened and scored against a published rubric, and every participant gets written feedback.", href: "/ygic/how-it-works", cta: "Rules and judging" },
  { photo: photo("ygic-736"), title: "A complete innovation kit for institutions", text: "Invite links, nominations, reports and certificates for schools, colleges and universities.", href: "/institutions", cta: "For institutions" },
];

const JOURNEY = [
  { t: "Institutions bring students", d: "Register, share an invite link or QR code, and nominate teams.", href: "/institutions", photo: photo("ygic-378") },
  { t: "Ideas are shared at YGIC", d: "Screened, presented on stage and scored by a jury.", href: "/ygic", photo: photo("ygic-073") },
  { t: "The best are honoured", d: "Winning projects receive the Torchbearer Awards.", href: "/awards", photo: photo("awards-honour") },
  { t: "Innovators keep building", d: "Mentoring, a documentary reel and a magazine feature.", href: "/torchbearer-programme", photo: photo("ygic-054") },
];

export default async function HomePage() {
  const [pkg, events, announcement] = await Promise.all([getActivePackage(), getPublicEvents(), getAnnouncement()]);
  const upcoming = events.filter((e) => ["registration_open", "published", "full"].includes(e.status)).slice(0, 4);
  const news = [
    { date: "2026-12-19", text: `${YGIC_2026.name} held at ${YGIC_2026.venue}: results published`, href: "/ygic#results", isNew: true },
    { date: "2026-12-06", text: "Torchbearer Awards 2026 covered by Eenadu, Sakshi, Andhra Prabha and others", href: "/media#press", isNew: true },
    { date: "2026-12-05", text: "Five student projects honoured at the Torchbearer Awards 2026, DPS Miyapur", href: "/awards" },
    { date: "2026-12-01", text: "DPS – The Torchbearer documentary series now online", href: "/media#films" },
  ];

  return (
    <>
      <HeroSlider slides={SLIDES}><HeroAudienceButtons /></HeroSlider>
      {announcement && <AtAGlance data={announcement} />}

      <NewsTicker items={news} />

      {/* About + notice board + events */}
      <Section tone="white">
        <div className="grid gap-5 lg:grid-cols-[1.35fr_1fr_1fr]">
          <Panel title="About the programme" action={<Link href="/about">Read more</Link>}>
            <div className="grid gap-4 sm:grid-cols-[180px_1fr] lg:grid-cols-1 xl:grid-cols-[170px_1fr]">
              <div className="relative aspect-[4/3] overflow-hidden rounded-sm bg-surface-muted"><Image src={photo("ygic-368").src} alt={photo("ygic-368").alt} fill sizes="200px" className="object-cover" /></div>
              <div className="text-sm leading-relaxed text-muted-foreground">
                <p><span className="font-semibold text-primary">Torchbearer Innovate India</span> is OneGrasp&apos;s innovation programme for schools, colleges and young professionals. It runs as one journey: ideas are shared at the Youth Global Innovation Championship (YGIC), the best are honoured at the Torchbearer Awards, and mentors help innovators build what they presented.</p>
                <p className="mt-2">OneGrasp is based in Hyderabad and the USA and has organised over 500 international conferences across 11 disciplines.</p>
              </div>
            </div>
          </Panel>
          <Panel title="Notice board" tone="programme" action={<Link href="/media#press">All news</Link>} bodyClassName="p-0">
            <ul className="divide-y divide-border text-sm">
              {news.slice(0, 4).map((n) => (
                <li key={n.text}>
                  <Link href={n.href} className="flex gap-3 px-4 py-3 hover:bg-surface-muted">
                    <span className="w-12 shrink-0 text-center leading-tight"><span className="block text-lg font-semibold text-primary num">{new Date(n.date).getUTCDate()}</span><span className="block text-[0.65rem] uppercase text-subtle-foreground">{new Date(n.date).toLocaleString("en-IN", { month: "short", timeZone: "UTC" })} {new Date(n.date).getUTCFullYear()}</span></span>
                    <span className="text-foreground">{n.text}{n.isNew && <span className="ml-1.5 rounded-sm bg-danger px-1 py-px align-middle text-[0.6rem] font-semibold uppercase text-white">New</span>}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </Panel>
          <Panel title="Upcoming events" tone="gold" action={<Link href="/events">Calendar</Link>} bodyClassName="p-0">
            {upcoming.length ? (
              <ul className="divide-y divide-border text-sm">
                {upcoming.map((e) => (
                  <li key={e.id}>
                    <Link href={`/events/${e.slug}`} className="block px-4 py-3 hover:bg-surface-muted">
                      <span className="flex items-center gap-1.5 text-xs text-subtle-foreground"><CalendarDays className="size-3.5" aria-hidden />{e.starts_at ? formatDate(e.starts_at) : "Date to be announced"} · {labelOf(EVENT_TYPES, e.event_type)}</span>
                      <span className="mt-0.5 block font-medium text-primary">{e.name}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : <p className="p-4 text-sm text-muted-foreground">The 2027 calendar will be published here.</p>}
          </Panel>
        </div>
      </Section>

      {/* Journey */}
      <Section tone="muted">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHeading title="One journey, from an idea to the stage" intro="A complete innovation kit for institutions, run by OneGrasp from start to finish." />
          <Link href="/institutions" className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline">The kit for institutions <ChevronRight className="size-4" aria-hidden /></Link>
        </div>
        <ol className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {JOURNEY.map((j, i) => (
            <li key={j.t}>
              <Link href={j.href} className="group flex h-full flex-col overflow-hidden rounded-md border border-border bg-white hover:border-primary">
                <span className="relative block aspect-[16/10] overflow-hidden bg-surface-muted">
                  <Image src={j.photo.src} alt={j.photo.alt} fill sizes="(min-width:1024px) 25vw, 50vw" className="object-cover transition-transform duration-500 group-hover:scale-[1.04]" />
                  <span className="absolute left-0 top-0 bg-primary px-2.5 py-1 text-xs font-semibold text-accent">Step {i + 1}</span>
                </span>
                <span className="flex flex-1 flex-col p-4">
                  <span className="font-semibold text-primary group-hover:underline">{j.t}</span>
                  <span className="mt-1 text-sm text-muted-foreground">{j.d}</span>
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </Section>

      {/* Photo strip */}
      <section className="bg-primary py-8 text-white">
        <div className="container-page mb-5 flex flex-wrap items-end justify-between gap-4">
          <SectionHeading tone="navy" title={`Photo gallery: ${YGIC_2026.name}, Kadapa`} />
          <Link href="/media" className="inline-flex items-center gap-1 text-sm font-semibold text-accent hover:underline">View all photos <ChevronRight className="size-4" aria-hidden /></Link>
        </div>
        <PhotoMarquee photos={YGIC_PHOTOS} label="Photos from YGIC 2026" />
      </section>

      {/* Awards + quote */}
      <Section tone="white" id="awards">
        <div className="grid gap-6 lg:grid-cols-[1fr_1.3fr]">
          <div>
            <SectionHeading title="Torchbearer Awards 2026" intro={`${AWARDS_2026.date} · ${AWARDS_2026.venue}`} />
            <table className="mt-5 w-full overflow-hidden rounded-md border border-border text-sm">
              <thead className="bg-primary text-left text-white"><tr><th className="px-3 py-2 font-medium">#</th><th className="px-3 py-2 font-medium">Project</th><th className="px-3 py-2 font-medium">Domain</th></tr></thead>
              <tbody className="divide-y divide-border">
                {AWARDS_2026.projects.map((p, i) => <tr key={p.name} className="even:bg-surface-muted/60"><td className="px-3 py-2.5 text-subtle-foreground num">{i + 1}</td><td className="px-3 py-2.5 font-semibold text-primary">{p.name}</td><td className="px-3 py-2.5 text-muted-foreground">{p.domain}</td></tr>)}
              </tbody>
            </table>
            <figure className="mt-5 rounded-md border-l-[3px] border-accent bg-surface-warm p-4">
              <Quote className="size-5 text-accent" aria-hidden />
              <blockquote className="mt-1 font-medium leading-snug text-primary">Education is not just about marks; creativity must be encouraged.</blockquote>
              <figcaption className="mt-2 text-xs text-muted-foreground">Jayesh Ranjan, Special Chief Secretary, Government of Telangana, chief guest</figcaption>
            </figure>
          </div>
          <div>
            <PhotoGrid photos={AWARDS_PHOTOS} columns={2} meta={`${AWARDS_2026.name} · ${AWARDS_2026.date}`} />
            <div className="mt-4 flex flex-wrap gap-3"><ButtonLink href="/awards" size="sm">About the awards</ButtonLink><ButtonLink href="/media#films" size="sm" variant="outline">Watch the films</ButtonLink></div>
          </div>
        </div>
      </Section>

      {/* Films */}
      <Section tone="muted" id="films">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHeading title="Films: DPS – The Torchbearer" intro="Five projects, one vision. The trailer, the full documentary and a film for each winning project." />
          <Link href="/media#films" className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline">All films <ChevronRight className="size-4" aria-hidden /></Link>
        </div>
        <div className="mt-6 grid gap-4 lg:grid-cols-[1.5fr_1fr]">
          <VideoPlayer video={VIDEOS.trailer} />
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-1">
            <VideoCard video={VIDEOS.documentary} />
            <VideoCard video={VIDEOS.teaser} />
          </div>
        </div>
        <ul className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
          {VIDEOS.episodes.map((v) => <li key={v.id}><VideoCard video={v} /></li>)}
        </ul>
      </Section>

      {/* Press */}
      <Section tone="white" id="press">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHeading title="In the news" intro="Coverage of the Torchbearer Awards 2026 in regional and English dailies, 6 December 2026." />
          <Link href="/media#press" className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline">Press register <ChevronRight className="size-4" aria-hidden /></Link>
        </div>
        <PressWall items={PRESS} limit={4} className="mt-6" />
      </Section>

      {/* Mentoring + eligibility */}
      <Section tone="muted">
        <div className="grid gap-5 lg:grid-cols-2">
          {pkg && (
            <Panel title="Step 4: mentored development" tone="programme" action={<Link href="/torchbearer-programme">Details</Link>}>
              <ul className="divide-y divide-border text-sm">
                {pkg.package_components.map((c, i) => (
                  <li key={c.code} className="flex items-center justify-between gap-4 py-2.5">
                    <span className="flex items-center gap-3"><span className="grid size-6 shrink-0 place-items-center rounded-sm bg-programme-soft text-xs font-semibold text-programme num">{i + 1}</span><span className="font-medium text-foreground">{c.name}</span></span>
                    <span className="shrink-0 text-xs text-subtle-foreground num">Value {formatINR(c.stated_value_paise)}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-3 flex flex-wrap items-baseline justify-between gap-2 border-t border-border pt-3 text-sm">
                <span className="text-muted-foreground">Programme fee, confirmed before payment</span>
                <span className="text-lg font-semibold text-programme num">{formatINR(pkg.fee_paise)} <span className="text-xs font-normal text-muted-foreground">per student</span></span>
              </p>
            </Panel>
          )}
          <Panel title="Who can take part" action={<Link href="/individuals">Eligibility</Link>}>
            <ul className="grid gap-x-6 text-sm sm:grid-cols-2">
              {WHO_CAN_PARTICIPATE.map((w) => (
                <li key={w.group} className="flex gap-2 border-b border-border py-2.5 last:border-0 sm:[&:nth-last-child(2)]:border-0">
                  <Check className="mt-0.5 size-4 shrink-0 text-accent-strong" aria-hidden />
                  <span><span className="block font-medium text-foreground">{w.group}</span><span className="text-xs text-muted-foreground">{w.detail}</span></span>
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      </Section>

      {/* CTA band */}
      <section className="bg-primary text-white">
        <div className="container-page flex flex-col items-start justify-between gap-4 py-8 md:flex-row md:items-center">
          <div>
            <p className="text-xl font-semibold">Bring the Torchbearer journey to your institution</p>
            <p className="mt-1 text-sm text-white/75">Registration is free and takes about two minutes.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <ButtonLink href="/register?type=institution" variant="gold">Register your institution <ArrowRight className="size-4" aria-hidden /></ButtonLink>
            <ButtonLink href="/contact?topic=institutions" variant="light">Talk to us</ButtonLink>
          </div>
        </div>
      </section>
    </>
  );
}
