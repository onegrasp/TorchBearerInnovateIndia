import { PageTitle } from "@/components/dashboard/shell";
import { DataTable, td } from "@/components/admin/table";
import { requireStaff } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { formatDateTime } from "@/lib/utils";

export default async function AuditPage() {
  await requireStaff("audit.read");
  const { data } = await (await createClient()).from("audit_logs").select("id, action, entity, entity_id, details, created_at, profiles(full_name)").order("created_at", { ascending: false }).limit(300);
  return (
    <>
      <PageTitle title="Audit log" description="Sensitive and administrative actions, newest first." />
      <DataTable caption="Audit log" head={["When", "Who", "Action", "Record", "Details"]} empty={!data?.length}>
        {(data ?? []).map((a) => (
          <tr key={a.id}><td className={`${td} whitespace-nowrap`}>{formatDateTime(a.created_at)}</td><td className={td}>{(a.profiles as unknown as { full_name: string } | null)?.full_name ?? "System or guardian"}</td><td className={`${td} font-mono text-xs`}>{a.action}</td><td className={`${td} text-xs`}>{a.entity}<br /><span className="font-mono text-muted-foreground">{a.entity_id?.slice(0, 8)}</span></td><td className={`${td} font-mono text-[0.7rem] text-muted-foreground`}>{JSON.stringify(a.details)}</td></tr>
        ))}
      </DataTable>
    </>
  );
}
