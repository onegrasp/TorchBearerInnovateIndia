import Link from "next/link";
import { Plus } from "lucide-react";
import { PageTitle } from "@/components/dashboard/shell";
import { StatusBadge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/field";
import { DataTable, td } from "@/components/admin/table";
import { ActionForm } from "@/components/admin/forms";
import { requireStaff } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { checkInTicket } from "@/server/actions/admin";
import { EVENT_TYPES, labelOf } from "@/lib/content";
import { formatDateTime } from "@/lib/utils";

export default async function AdminEvents() {
  await requireStaff("events.manage");
  const supabase = await createClient();
  const { data } = await supabase.from("events").select("id, slug, name, event_type, status, starts_at, capacity, event_registrations(count)").order("starts_at", { ascending: true, nullsFirst: false });
  return (
    <>
      <PageTitle title="Events and check-in" description="Publish dates only once they are confirmed." action={<ButtonLink href="/admin/events/new"><Plus className="size-4" aria-hidden /> New event</ButtonLink>} />
      <Card className="mb-6"><CardHeader title="Check in a ticket" description="Scan the attendee's QR code with a scanner, or type the ticket code." /><CardBody>
        <ActionForm action={checkInTicket} submit="Check in" className="flex flex-wrap items-start gap-3"><Input name="ticket" placeholder="Ticket code" aria-label="Ticket code" className="max-w-xs font-mono uppercase" autoComplete="off" /></ActionForm>
      </CardBody></Card>
      <DataTable caption="Events" head={["Event", "Type", "When", "Registrations", "Status"]} empty={!data?.length}>
        {(data ?? []).map((e) => (
          <tr key={e.id}>
            <td className={td}><Link href={`/admin/events/${e.id}`} className="font-semibold text-primary underline-offset-2 hover:underline">{e.name}</Link><p className="text-xs text-muted-foreground">/events/{e.slug}</p></td>
            <td className={td}>{labelOf(EVENT_TYPES, e.event_type)}</td>
            <td className={td}>{formatDateTime(e.starts_at)}</td>
            <td className={td}>{(e.event_registrations as unknown as { count: number }[])[0]?.count ?? 0}{e.capacity ? ` / ${e.capacity}` : ""}</td>
            <td className={td}><StatusBadge status={e.status} /></td>
          </tr>
        ))}
      </DataTable>
    </>
  );
}
