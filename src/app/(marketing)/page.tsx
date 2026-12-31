import Image from "next/image";
import Link from "next/link";
import { CalendarDays, ChevronRight, Quote } from "lucide-react";
import { Panel, Section, SectionHeading } from "@/components/marketing/blocks";
import { HeroSlider, type Slide } from "@/components/marketing/hero-slider";
import { HeroAudienceButtons } from "@/components/marketing/hero-audience";
import { NewsTicker } from "@/components/marketing/news-ticker";
import { Magazine } from "@/components/marketing/magazine";
import { TakePart } from "@/components/marketing/take-part";
import { TopStories } from "@/components/marketing/latest-blogs";
import { OnlineCoverage } from "@/components/marketing/online-coverage";
import { JsonLd } from "@/components/blog/json-ld";
import { SITE } from "@/lib/site";
import { RegisterButton } from "@/components/registration/register-button";
import { ButtonLink } from "@/components/ui/button";
import { PhotoMarquee } from "@/components/media/marquee";
import { VideoCard, VideoPlayer } from "@/components/media/video";
import { PressWall } from "@/components/media/press";
import { PhotoGrid } from "@/components/media/gallery";
import { getAnnouncement, getPublicEvents, getPublishedPackage } from "@/lib/data/public";
import { EVENT_TYPES, labelOf } from "@/lib/content";
import { AWARDS_2026, AWARDS_PHOTOS, PRESS, VIDEOS, YGIC_2026, YGIC_PHOTOS, photo } from "@/lib/media";
import { formatDate, formatINR } from "@/lib/utils";

export const metadata = { alternates: { canonical: "/" } };

const SLIDES: Slide[] = [
  { photo: photo("ygic-568"), title: "Have an idea? Present it, get feedback and build it", text: "Torchbearer Innovate India is OneGrasp's platform for students and young innovators. Present your idea at the Youth Global Innovation Championship (YGIC).", href: "/#start", cta: "Which option is mine?" },
  { photo: photo("ygic-652"), title: "YGIC 2026 winners announced in Kadapa", text: `${YGIC_2026.date} at ${YGIC_2026.venue}, organised by ${YGIC_2026.partners}.`, href: "/ygic#results", cta: "See the results" },
  { photo: photo("awards-stage"), title: "Student projects on stage", text: `Five student innovation projects recognised on ${AWARDS_2026.date} at DPS Miyapur, Hyderabad.`, href: "/awards", cta: "See the projects", position: "center 35%" },
  { photo: photo("ygic-177"), title: "Judged by experts, project by project", text: "Every idea is screened and scored against a published rubric, and every participant gets written feedback.", href: "/ygic/how-it-works", cta: "Rules and judging" },
  { photo: photo("ygic-736"), title: "A complete innovation kit for institutions", text: "Invite links, nominations, reports and certificates for schools, colleges and universities.", href: "/institutions", cta: "For institutions" },
];

const STEPS = [
  ["Register", "Create your account on one short form."],
  ["Share your idea", "Describe the problem and how you would solve it. No idea yet? We help you find one."],
  ["Present at YGIC", "Shortlisted ideas are presented to a jury."],
  ["Get feedback and keep building", "Every participant gets written feedback. Standout projects are recognised."],
] as const;

const more = "font-semibold text-primary underline underline-offset-4";
const h2 = "text-2xl font-semibold text-primary";

export default async function HomePage() {
  const [pkg, events, announcement] = await Promise.all([getPublishedPackage(), getPublicEvents(), getAnnouncement()]);
  const upcoming = events.filter((e) => ["registration_open", "published", "full"].includes(e.status)).slice(0, 4);
  const news = [
    { date: "2026-12-19", text: `${YGIC_2026.name} held at ${YGIC_2026.venue}: results published`, href: "/ygic#results", isNew: true },
    { date: "2026-12-06", text: "Torchbearer 2026 covered by Eenadu, Sakshi, Andhra Prabha and others", href: "/media#press", isNew: true },
    { date: "2026-12-05", text: "Five student projects recognised at DPS Miyapur", href: "/awards" },
    { date: "2026-12-01", text: "DPS – The Torchbearer documentary series now online", href: "/media#films" },
  ];

  const fee = pkg ? formatINR(pkg.fee_paise) : null;

  const paths = [
    { who: "I have an idea", what: "Enter it in the Youth Global Innovation Championship (YGIC).", cost: "₹2,000 registration, including GST. You never have to buy the training.",
      action: <RegisterButton audience="individual">Register and submit</RegisterButton>, more: "/ygic/how-it-works" },
    { who: "I don't have an idea yet", what: "Join the Torchbearer Programme: training and mentoring to find and build one.", cost: fee ? `${fee} per student, including GST.` : "Paid programme. The fee is shown before you pay.",
      action: <RegisterButton audience="individual">Register for training</RegisterButton>, more: "/torchbearer-programme" },
    { who: "I run a school or college", what: "Host YGIC and bring your students to it.", cost: "₹30,000 registration, including GST. Your students are enrolled at no extra charge.",
      action: <RegisterButton audience="institution">Register institution</RegisterButton>, more: "/institutions" },
    { who: "I am an investor", what: "See screened student projects and ask to meet the teams.", cost: "₹30,000 registration, including GST.",
      action: <RegisterButton audience="investor">Register as investor</RegisterButton>, more: "/investors" },
  ];
  const faqs: [string, string][] = [
    ["What is Torchbearer Innovate India?", "A platform by OneGrasp, Hyderabad, where students and innovators present ideas, get feedback and get help building them. The championship inside it is called YGIC."],
    ["Who can take part?", "School students from Class 6, ITI, diploma and college students, graduates, researchers, faculty, founders and working professionals."],
    ["Do I have to pay to enter YGIC?", "Yes, the registration fee: ₹2,000 for individuals, including GST. The Torchbearer training is separate and optional."],
    ["I am under 18. Can I register?", "Yes. Students from Class 6 can register."],
    ["Are prizes or investment guaranteed?", "No. Selection, recognition, publication and investment depend on evaluation and are never guaranteed."],
  ];

  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "Organization", name: SITE.name, url: SITE.url, email: SITE.email, telephone: SITE.phone, parentOrganization: { "@type": "Organization", name: SITE.legalName, url: SITE.website } }} />
      <HeroSlider slides={SLIDES}><HeroAudienceButtons /></HeroSlider>
      {announcement && (
        <div className="border-b border-border bg-surface-warm">
          <p className="container-page py-3 text-sm text-foreground">
            <span className="font-semibold text-primary">{announcement.title}</span>{" "}
            <Link href={`/register?type=${announcement.cta_audience}`} className={more}>{announcement.cta_label}</Link>
          </p>
        </div>
      )}

      <NewsTicker items={news} />

      <section id="start" aria-labelledby="start-title" className="scroll-mt-24 py-12">
        <div className="container-page">
          <h2 id="start-title" className={h2}>Start here: choose what fits you</h2>
          <ul className="mt-6 divide-y divide-border border-y border-border">
            {paths.map((p) => (
              <li key={p.who} className="grid gap-3 py-5 md:grid-cols-[1fr_2fr_auto] md:items-center md:gap-8">
                <h3 className="text-lg font-semibold text-primary">{p.who}</h3>
                <p className="text-muted-foreground">{p.what} <span className="text-foreground">{p.cost}</span> <Link href={p.more} className={more} aria-label={`Details: ${p.who}`}>Details</Link></p>
                <div className="md:w-56 [&>a]:w-full">{p.action}</div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="how-it-works" aria-labelledby="how-title" className="scroll-mt-24 bg-surface-muted py-12">
        <div className="container-page">
          <h2 id="how-title" className={h2}>How it works</h2>
          <ol className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map(([title, text], i) => (
              <li key={title} className="border-t-2 border-primary pt-3">
                <h3 className="font-semibold text-primary">{i + 1}. {title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>


      <TopStories />

      {/* About + notice board + events */}
      <Section tone="white">
        <div className="grid gap-5 lg:grid-cols-[1.35fr_1fr_1fr]">
          <Panel title="About the programme" action={<Link href="/about">Read more</Link>}>
            <div className="grid gap-4 sm:grid-cols-[180px_1fr] lg:grid-cols-1 xl:grid-cols-[170px_1fr]">
              <div className="relative aspect-[4/3] overflow-hidden rounded-sm bg-surface-muted"><Image src={photo("ygic-368").src} alt={photo("ygic-368").alt} fill sizes="200px" className="object-cover" /></div>
              <div className="text-sm leading-relaxed text-muted-foreground">
                <p><span className="font-semibold text-primary">Torchbearer Innovate India</span> is OneGrasp&apos;s innovation programme for schools, colleges and young professionals. Its Youth Global Innovation Championship (YGIC) is where ideas are shared, and mentors then help innovators build what they presented.</p>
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

      {/* Photo strip */}
      <section className="bg-primary py-8 text-white">
        <div className="container-page mb-5 flex flex-wrap items-end justify-between gap-4">
          <SectionHeading tone="navy" title={`Photo gallery: ${YGIC_2026.name}, Kadapa`} />
          <Link href="/media" className="inline-flex items-center gap-1 text-sm font-semibold text-accent hover:underline">View all photos <ChevronRight className="size-4" aria-hidden /></Link>
        </div>
        <PhotoMarquee photos={YGIC_PHOTOS} label="Photos from YGIC 2026" />
      </section>

      {/* Recognition + quote */}
      <Section tone="white" id="awards">
        <div className="grid gap-6 lg:grid-cols-[1fr_1.3fr]">
          <div>
            <SectionHeading title="Recognised projects, 2026" intro={`${AWARDS_2026.date} · ${AWARDS_2026.venue}`} />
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
            <div className="mt-4 flex flex-wrap gap-3"><ButtonLink href="/awards" size="sm">About the projects</ButtonLink><ButtonLink href="/media#films" size="sm" variant="outline">Watch the films</ButtonLink></div>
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

      <Magazine />

      {/* Press */}
      <Section tone="white" id="press">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHeading title="In the news" intro="Coverage of Torchbearer 2026 in regional and English dailies, 6 December 2026." />
          <Link href="/media#press" className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline">Press register <ChevronRight className="size-4" aria-hidden /></Link>
        </div>
        <PressWall items={PRESS} limit={4} className="mt-6" />
        <OnlineCoverage className="mt-10" />
      </Section>

      {/* Mentoring */}
      <Section tone="muted">
        <div className="mx-auto max-w-3xl">
          {pkg && (
            <Panel title="What the Torchbearer Programme includes" tone="programme" action={<Link href="/torchbearer-programme">Details</Link>}>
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
        </div>
      </Section>

      <section aria-labelledby="faq-title" className="bg-surface-muted py-12">
        <div className="container-page max-w-3xl">
            <h2 id="faq-title" className={h2}>Common questions</h2>
            <div className="mt-5 divide-y divide-border border-y border-border">
              {faqs.map(([q, a]) => (
                <details key={q} className="py-3">
                  <summary className="cursor-pointer font-semibold text-primary">{q}</summary>
                  <p className="mt-2 text-sm text-muted-foreground">{a}</p>
                </details>
              ))}
            </div>
            <p className="mt-5 text-sm text-muted-foreground">Still unsure? Call <a href={SITE.phoneHref} className={more}>{SITE.phone}</a> or write to <a href={`mailto:${SITE.email}`} className={more}>{SITE.email}</a>.</p>
        </div>
      </section>

      <TakePart />
    </>
  );
}
