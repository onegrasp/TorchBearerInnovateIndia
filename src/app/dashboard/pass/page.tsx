import QRCode from "qrcode";
import Link from "next/link";
import { DashboardShell, PageTitle } from "@/components/dashboard/shell";
import { MemberGate } from "@/components/dashboard/member-gate";
import { navFor } from "@/components/dashboard/navs";
import { Card, CardBody, CardHeader, EmptyState } from "@/components/ui/card";
import { ButtonLink } from "@/components/ui/button";
import { requireViewer, type Viewer } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { formatDate, formatDateTime, humanize } from "@/lib/utils";

export default async function PassPage() {
  const viewer = await requireViewer("/dashboard/pass");
  const { nav, area } = navFor(viewer);
  return (
    <DashboardShell viewer={viewer} nav={nav} area={area}>
      <MemberGate viewer={viewer}><Pass viewer={viewer} /></MemberGate>
    </DashboardShell>
  );
}

async function Pass({ viewer }: { viewer: Viewer }) {
  const supabase = await createClient();
  const [{ data: pass }, { data: regs }] = await Promise.all([
    supabase.from("member_passes").select("pass_number, issued_at").eq("user_id", viewer.id).maybeSingle(),
    supabase.from("event_registrations").select("id, status, ticket_code, events(slug, name, starts_at, venue_name)").eq("user_id", viewer.id).neq("status", "cancelled"),
  ]);
  if (!pass) return <EmptyState title="No ID pass yet" body="Your pass is issued when your registration payment is confirmed." />;
  const qr = await QRCode.toDataURL(`TII-PASS:${pass.pass_number}`, { margin: 1, width: 260, color: { dark: "#08132a", light: "#ffffff" } });
  return (
    <>
      <PageTitle title="My ID pass" description="Show this QR code at the entrance." />
      <div className="grid gap-6 lg:grid-cols-[340px_1fr]">
        <section aria-label="Member ID pass" className="overflow-hidden rounded-md border-2 border-primary bg-white text-center">
          <p className="bg-primary px-4 py-3 text-sm font-semibold text-white">Torchbearer Innovate India</p>
          <div className="space-y-2 p-5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={qr} alt={`QR code for member ID ${pass.pass_number}`} className="mx-auto size-56" />
            <p className="font-mono text-xl font-semibold tracking-wider text-primary">{pass.pass_number}</p>
            <p className="font-semibold">{viewer.fullName}</p>
            <p className="text-sm text-muted-foreground">{humanize(viewer.audience)} · member since {formatDate(pass.issued_at)}</p>
          </div>
        </section>
        <Card><CardHeader title="Your booked events" /><CardBody className="space-y-4">
          {regs?.length ? <ul className="divide-y divide-border">{regs.map((r) => {
            const e = r.events as unknown as { slug: string; name: string; starts_at: string | null; venue_name: string | null };
            return <li key={r.id} className="py-3 first:pt-0"><Link href={`/events/${e.slug}`} className="font-semibold text-primary underline-offset-2 hover:underline">{e.name}</Link><p className="text-sm text-muted-foreground">{formatDateTime(e.starts_at)} · {e.venue_name ?? "Venue to be announced"}</p><p className="font-mono text-xs">Ticket {r.ticket_code}</p></li>;
          })}</ul> : <p className="text-sm text-muted-foreground">No events booked yet.</p>}
          <ButtonLink href="/events" variant="outline" size="sm">Explore all events</ButtonLink>
        </CardBody></Card>
      </div>
    </>
  );
}
