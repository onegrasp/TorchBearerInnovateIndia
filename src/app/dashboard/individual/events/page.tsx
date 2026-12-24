import Link from "next/link";
import QRCode from "qrcode";
import { CalendarDays, MapPin, Ticket } from "lucide-react";
import { PageTitle } from "@/components/dashboard/shell";
import { Card, CardBody, EmptyState } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { CancelRegistration } from "@/components/events/cancel-registration";
import { requireViewer } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { formatDateTime } from "@/lib/utils";

type Ev = { id: string; slug: string; name: string; starts_at: string | null; venue_name: string | null; status: string };

export default async function MyEventsPage() {
  const viewer = await requireViewer();
  const { data } = await (await createClient()).from("event_registrations").select("id, status, ticket_code, created_at, events(id, slug, name, starts_at, venue_name, status)").eq("user_id", viewer.id).order("created_at", { ascending: false });
  const regs = await Promise.all((data ?? []).map(async (r) => ({ ...r, ev: r.events as unknown as Ev, qr: await QRCode.toDataURL(`TII-TICKET:${r.ticket_code}`, { margin: 1, width: 220, color: { dark: "#08132a", light: "#ffffff" } }) })));
  return (
    <>
      <PageTitle title="Events and YGIC" description="Your tickets. Show the QR code at the entrance to check in." action={<ButtonLink href="/events" variant="outline">Find events</ButtonLink>} />
      {regs.length ? (
        <div className="grid gap-4 md:grid-cols-2">
          {regs.map((r) => (
            <Card key={r.id} className={r.status === "cancelled" ? "opacity-60" : ""}>
              <CardBody className="flex gap-5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {r.status !== "cancelled" && r.status !== "waitlisted" ? <img src={r.qr} alt={`QR ticket ${r.ticket_code}`} className="size-32 shrink-0 rounded-md border border-border" /> : <div className="grid size-32 shrink-0 place-items-center rounded-md bg-surface-muted"><Ticket className="size-8 text-subtle-foreground" aria-hidden /></div>}
                <div className="min-w-0 space-y-1.5">
                  <StatusBadge status={r.status} />
                  <Link href={`/events/${r.ev.slug}`} className="block font-semibold text-primary underline-offset-2 hover:underline">{r.ev.name}</Link>
                  <p className="text-sm text-muted-foreground"><CalendarDays className="mr-1 inline size-3.5" aria-hidden />{formatDateTime(r.ev.starts_at)}</p>
                  <p className="text-sm text-muted-foreground"><MapPin className="mr-1 inline size-3.5" aria-hidden />{r.ev.venue_name ?? "Venue to be confirmed"}</p>
                  <p className="font-mono text-xs tracking-wider text-subtle-foreground">Ticket {r.ticket_code}</p>
                  {["registered", "waitlisted", "confirmed"].includes(r.status) && <CancelRegistration eventId={r.ev.id} slug={r.ev.slug} />}
                </div>
              </CardBody>
            </Card>
          ))}
        </div>
      ) : <EmptyState icon={<Ticket className="size-5" />} title="No tickets yet" body="Book a place at a monthly Hyderabad event or YGIC." action={<ButtonLink href="/events">See the events calendar</ButtonLink>} />}
    </>
  );
}
