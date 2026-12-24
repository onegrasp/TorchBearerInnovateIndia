import { PageTitle } from "@/components/dashboard/shell";
import { DataTable, td } from "@/components/admin/table";
import { InlineSelectAction } from "@/components/admin/forms";
import { requireStaff } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { setTicketStatus } from "@/server/actions/admin";
import { formatDateTime, humanize } from "@/lib/utils";

export default async function SupportAdmin() {
  await requireStaff("support.manage");
  const { data } = await (await createClient()).from("support_tickets").select("*").order("created_at", { ascending: false }).limit(300);
  return (
    <>
      <PageTitle title="Support tickets" description="Contact-form enquiries and dashboard support requests." />
      <DataTable caption="Tickets" head={["When", "From", "Topic", "Message", "Status"]} empty={!data?.length}>
        {(data ?? []).map((t) => (
          <tr key={t.id}><td className={`${td} whitespace-nowrap`}>{formatDateTime(t.created_at)}</td><td className={td}><p className="font-semibold">{t.name}</p><p className="text-xs text-muted-foreground">{t.email}</p></td><td className={td}>{humanize(t.topic)}</td><td className={`${td} max-w-md`}><p className="font-semibold">{t.subject}</p><p className="whitespace-pre-line text-xs text-muted-foreground">{t.body}</p></td>
            <td className={td}><InlineSelectAction id={t.id} value={t.status} label="Ticket status" options={["open", "in_progress", "resolved", "closed"].map((s) => ({ value: s, label: humanize(s) }))} call={async (id, s) => { "use server"; await setTicketStatus(id, s); }} /></td></tr>
        ))}
      </DataTable>
    </>
  );
}
