import { photo } from "@/lib/media";
import { notFound } from "next/navigation";
import { CalendarDays, Clock, IndianRupee, MapPin, Users } from "lucide-react";
import { PageHero, Section, Figure } from "@/components/marketing/blocks";
import { StatusBadge } from "@/components/ui/badge";
import { Card, CardBody } from "@/components/ui/card";
import { EventRegister } from "@/components/events/event-register";
import { createPublicClient } from "@/lib/supabase/public";
import { createClient } from "@/lib/supabase/server";
import { getViewer } from "@/lib/auth";
import { getFee, getUpcomingMonths, hasAccess } from "@/lib/access";
import { RegistrationPay } from "@/components/dashboard/registration-pay";
import { ButtonLink } from "@/components/ui/button";
import { EVENT_TYPES, labelOf } from "@/lib/content";
import { formatDateTime, formatINR, humanize } from "@/lib/utils";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  return { alternates: { canonical: `/events/${(await params).slug}` } };
}

export default async function EventPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const pub = createPublicClient();
  const { data: e } = await pub.from("events").select("*").eq("slug", slug).maybeSingle();
  if (!e) notFound();
  const { data: speakers } = await pub.from("event_speakers").select("name, role, designation").eq("event_id", e.id).order("sort");
  const viewer = await getViewer();
  let existing: string | null = null;
  if (viewer) {
    const { data } = await (await createClient()).from("event_registrations").select("status").eq("event_id", e.id).eq("user_id", viewer.id).maybeSingle();
    existing = data?.status ?? null;
  }
  let pay: React.ReactNode = null;
  if (viewer && viewer.audience !== "staff" && !existing && e.status === "registration_open") {
    const db = await createClient();
    const [{ data: seat }, member] = await Promise.all([db.rpc("my_seat", { _event_id: e.id }), hasAccess()]);
    const month = (await getUpcomingMonths()).find((m) => m.id === e.id);
    const fee = month && seat !== true ? await getFee(viewer.audience) : null;
    if (month && fee) pay = <div className="space-y-3"><p className="text-sm font-semibold">Pay {formatINR(fee.amount_paise)} to attend this month</p><RegistrationPay months={[month]} amountPaise={fee.amount_paise} terms={fee.terms_version} open={fee.payments_enabled} /></div>;
    else if (!member && seat !== true) pay = <ButtonLink href="/dashboard" className="w-full">Pay your registration fee to book</ButtonLink>;
  }
  const agenda = (e.agenda ?? []) as { time?: string; title: string }[];
  const faqs = (e.faqs ?? []) as { q: string; a: string }[];
  return (
    <>
      <PageHero eyebrow={labelOf(EVENT_TYPES, e.event_type)} title={e.name} intro={e.summary ?? undefined}>
        <StatusBadge status={e.status} label={e.status === "registration_open" ? "Registration open" : undefined} />
      </PageHero>
      <Section>
        <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
          <div className="space-y-8">
            <Figure photo={e.is_ygic ? photo("ygic-378") : photo("ygic-568")} className="[&>div]:aspect-[21/9]" />
            {e.description && <div><h2 className="text-xl font-semibold text-primary">About this event</h2><p className="mt-3 whitespace-pre-line leading-relaxed text-muted-foreground">{e.description}</p></div>}
            {e.theme && <p className="text-sm"><span className="font-semibold">Theme:</span> {e.theme}</p>}
            <div>
              <h2 className="text-xl font-semibold text-primary">Agenda</h2>
              {agenda.length ? (
                <ol className="mt-3 divide-y divide-border rounded-card border border-border bg-white">
                  {agenda.map((a, i) => <li key={i} className="flex gap-4 px-5 py-3 text-sm"><span className="w-20 shrink-0 font-semibold text-accent-strong">{a.time}</span>{a.title}</li>)}
                </ol>
              ) : <p className="mt-2 text-sm text-muted-foreground">The agenda will be published closer to the date.</p>}
            </div>
            <div>
              <h2 className="text-xl font-semibold text-primary">Speakers, judges and investors</h2>
              {speakers?.length ? (
                <ul className="mt-3 grid gap-3 sm:grid-cols-2">{speakers.map((s) => <li key={s.name} className="rounded-md border border-border bg-white p-4"><p className="font-semibold">{s.name}</p><p className="text-sm text-muted-foreground">{humanize(s.role)}{s.designation ? ` · ${s.designation}` : ""}</p></li>)}</ul>
              ) : <p className="mt-2 text-sm text-muted-foreground">Only confirmed names are listed. None are confirmed yet.</p>}
            </div>
            {faqs.length > 0 && <div><h2 className="text-xl font-semibold text-primary">FAQs</h2>{faqs.map((f) => <details key={f.q} className="mt-3 rounded-md border border-border bg-white p-4"><summary className="cursor-pointer font-semibold">{f.q}</summary><p className="mt-2 text-sm text-muted-foreground">{f.a}</p></details>)}</div>}
          </div>
          <aside className="lg:sticky lg:top-28 lg:self-start">
            <Card>
              <CardBody className="space-y-4">
                <dl className="space-y-3 text-sm">
                  <div className="flex gap-3"><CalendarDays className="size-4 shrink-0 text-accent-strong" aria-hidden /><div><dt className="font-semibold">When</dt><dd className="text-muted-foreground">{formatDateTime(e.starts_at)}</dd></div></div>
                  <div className="flex gap-3"><MapPin className="size-4 shrink-0 text-accent-strong" aria-hidden /><div><dt className="font-semibold">Where</dt><dd className="text-muted-foreground">{e.venue_name ?? "Venue to be confirmed"}{e.venue_address ? `, ${e.venue_address}` : ""}</dd></div></div>
                  <div className="flex gap-3"><Users className="size-4 shrink-0 text-accent-strong" aria-hidden /><div><dt className="font-semibold">Who can attend</dt><dd className="text-muted-foreground">{e.eligible_audiences?.length ? e.eligible_audiences.map(humanize).join(", ") : "Everyone"}{e.capacity ? ` · ${e.capacity} places` : ""}</dd></div></div>
                  <div className="flex gap-3"><IndianRupee className="size-4 shrink-0 text-accent-strong" aria-hidden /><div><dt className="font-semibold">Fee</dt><dd className="text-muted-foreground">{e.fee_paise ? formatINR(e.fee_paise) : "Included in your registration"}</dd></div></div>
                  {e.registration_closes_at && <div className="flex gap-3"><Clock className="size-4 shrink-0 text-accent-strong" aria-hidden /><div><dt className="font-semibold">Registration closes</dt><dd className="text-muted-foreground">{formatDateTime(e.registration_closes_at)}</dd></div></div>}
                </dl>
                {pay ?? <EventRegister eventId={e.id} slug={e.slug} open={e.status === "registration_open"} signedIn={!!viewer} existingStatus={existing} />}
              </CardBody>
            </Card>
          </aside>
        </div>
      </Section>
    </>
  );
}
