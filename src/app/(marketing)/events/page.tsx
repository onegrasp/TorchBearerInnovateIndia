import { photo } from "@/lib/media";
import Link from "next/link";
import { ArrowUpRight, CalendarDays, MapPin, Users } from "lucide-react";
import { PageHero, Section } from "@/components/marketing/blocks";
import { StatusBadge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/card";
import { getPublicEvents } from "@/lib/data/public";
import { EVENT_TYPES, labelOf } from "@/lib/content";
import { formatDate, formatINR } from "@/lib/utils";

export const metadata = {
  title: "Innovation events in Hyderabad: 2027 calendar",
  description: "Dates and registration for YGIC and student innovation events in Hyderabad.",
  alternates: { canonical: "/events" },
};

export default async function EventsPage() {
  const events = await getPublicEvents();
  const upcoming = events.filter((e) => e.status !== "completed" && e.status !== "cancelled");
  const past = events.filter((e) => e.status === "completed");
  return (
    <>
      <PageHero crumbs="Events" photo={photo("ygic-368")} eyebrow="Every month in Hyderabad" title="2027 events calendar"
        intro="Monthly innovation meetups, showcases, forums and challenges, with YGIC as the flagship. Dates, venues and fees are published here once confirmed." />
      <Section>
        <h2 className="text-xl font-semibold text-primary">Upcoming</h2>
        {upcoming.length === 0 ? (
          <div className="mt-6"><EmptyState icon={<CalendarDays className="size-5" />} title="Dates for 2027 are being confirmed" body="Register an account and we'll tell you as soon as each month's event opens for registration." /></div>
        ) : (
          <ul className="mt-6 grid gap-4 md:grid-cols-2">
            {upcoming.map((e) => (
              <li key={e.id}>
                <Link href={`/events/${e.slug}`} className="group flex h-full flex-col rounded-card border border-border bg-white p-6 hover:border-primary">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className={`eyebrow ${e.is_ygic ? "text-accent-strong" : "text-subtle-foreground"}`}>{labelOf(EVENT_TYPES, e.event_type)}</p>
                    <StatusBadge status={e.status} label={e.status === "registration_open" ? "Registration open" : undefined} />
                  </div>
                  <p className="mt-3 text-xl font-semibold text-primary">{e.name}</p>
                  {e.summary && <p className="mt-2 text-sm text-muted-foreground">{e.summary}</p>}
                  <dl className="mt-5 grid gap-2 text-sm text-foreground/80 sm:grid-cols-3">
                    <div className="flex items-center gap-2"><CalendarDays className="size-4 text-accent-strong" aria-hidden /><dt className="sr-only">Date</dt><dd>{formatDate(e.starts_at)}</dd></div>
                    <div className="flex items-center gap-2"><MapPin className="size-4 text-accent-strong" aria-hidden /><dt className="sr-only">Venue</dt><dd>{e.venue_name ?? "Venue to be confirmed"}</dd></div>
                    <div className="flex items-center gap-2"><Users className="size-4 text-accent-strong" aria-hidden /><dt className="sr-only">Fee</dt><dd>{e.fee_paise ? formatINR(e.fee_paise) : "Free"}{e.capacity ? ` · ${e.capacity} places` : ""}</dd></div>
                  </dl>
                  <span className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-primary">Details and registration <ArrowUpRight className="size-4" aria-hidden /></span>
                </Link>
              </li>
            ))}
          </ul>
        )}
        {past.length > 0 && (
          <>
            <h2 className="mt-8 text-xl font-semibold text-primary">Past events</h2>
            <ul className="mt-4 divide-y divide-border rounded-card border border-border bg-white">
              {past.map((e) => (
                <li key={e.id}><Link href={`/events/${e.slug}`} className="flex justify-between gap-4 px-5 py-4 hover:bg-background"><span className="font-semibold">{e.name}</span><span className="text-sm text-muted-foreground">{formatDate(e.starts_at)}</span></Link></li>
              ))}
            </ul>
          </>
        )}
      </Section>
    </>
  );
}
