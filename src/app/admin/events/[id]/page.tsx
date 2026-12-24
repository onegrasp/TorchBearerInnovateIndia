import { notFound } from "next/navigation";
import { PageTitle } from "@/components/dashboard/shell";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/badge";
import { EventForm } from "@/components/admin/event-form";
import { DataTable, td } from "@/components/admin/table";
import { ConfirmButton, InlineSelectAction } from "@/components/admin/forms";
import { requireStaff } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { issueParticipationCertificates, saveEvent, setRegistrationStatus } from "@/server/actions/admin";
import { formatDateTime } from "@/lib/utils";

const REG = ["registered", "waitlisted", "confirmed", "checked_in", "attended", "follow_up", "cancelled"];

export default async function AdminEvent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requireStaff("events.manage");
  const supabase = await createClient();
  const { data: ev } = await supabase.from("events").select("*").eq("id", id).maybeSingle();
  if (!ev) notFound();
  const { data: regs } = await supabase.from("event_registrations").select("id, status, ticket_code, created_at, checked_in_at, profiles(full_name, email, primary_audience)").eq("event_id", id).order("created_at");
  const attended = (regs ?? []).filter((r) => ["checked_in", "attended", "follow_up"].includes(r.status)).length;
  return (
    <>
      <PageTitle title={ev.name} description={`${(regs ?? []).filter((r) => r.status !== "cancelled").length} registered · ${attended} checked in`} action={<StatusBadge status={ev.status} />} />
      <div className="space-y-6">
        <Card><CardHeader title="Registrations" action={<ConfirmButton label="Issue participation certificates" confirm={`Issue to ${attended} checked-in attendees?`} onConfirm={issueParticipationCertificates.bind(null, id)} variant="primary" />} />
          <CardBody className="p-0 md:p-0">
            <DataTable caption="Registrations" head={["Name", "Type", "Ticket", "Registered", "Checked in", "Status"]} empty={!regs?.length}>
              {(regs ?? []).map((r) => {
                const p = r.profiles as unknown as { full_name: string; email: string; primary_audience: string };
                return <tr key={r.id}><td className={td}><p className="font-semibold">{p.full_name}</p><p className="text-xs text-muted-foreground">{p.email}</p></td><td className={`${td} capitalize`}>{p.primary_audience}</td><td className={`${td} font-mono text-xs`}>{r.ticket_code}</td><td className={td}>{formatDateTime(r.created_at)}</td><td className={td}>{r.checked_in_at ? formatDateTime(r.checked_in_at) : "—"}</td>
                  <td className={td}><InlineSelectAction id={r.id} value={r.status} label={`Status for ${p.full_name}`} options={REG.map((s) => ({ value: s, label: s.replace("_", " ") }))} call={async (rid, s) => { "use server"; await setRegistrationStatus(rid, id, s); }} /></td></tr>;
              })}
            </DataTable>
          </CardBody>
        </Card>
        <Card><CardHeader title="Event details" /><CardBody><EventForm action={saveEvent.bind(null, id)} ev={ev} /></CardBody></Card>
      </div>
    </>
  );
}
