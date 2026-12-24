import { PageTitle } from "@/components/dashboard/shell";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input, Select } from "@/components/ui/field";
import { DataTable, td } from "@/components/admin/table";
import { ActionForm, ConfirmButton } from "@/components/admin/forms";
import { requireStaff, STAFF_ROLES } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { grantRole, revokeRole } from "@/server/actions/admin";
import { humanize } from "@/lib/utils";

export default async function AdminUsers() {
  await requireStaff("roles.manage");
  const supabase = await createClient();
  const { data } = await supabase.from("user_roles").select("user_id, role, granted_at, profiles!user_roles_user_id_fkey(full_name, email)").in("role", [...STAFF_ROLES, "evaluator", "mentor"]).order("granted_at", { ascending: false });
  return (
    <>
      <PageTitle title="Users and roles" description="Give each person the narrowest role they need. Avoid Super Admin except for owners." />
      <Card className="mb-6"><CardHeader title="Grant a role" description="The person must already have an account." /><CardBody>
        <ActionForm action={grantRole} submit="Grant role" className="grid gap-2 sm:grid-cols-[1fr_260px_auto] sm:items-end">
          <Input name="email" type="email" placeholder="Email of an existing account" aria-label="Email" />
          <Select name="role" aria-label="Role" defaultValue="evaluator">{[...STAFF_ROLES, "evaluator", "mentor"].map((r) => <option key={r} value={r}>{humanize(r)}</option>)}</Select>
        </ActionForm>
      </CardBody></Card>
      <DataTable caption="Staff, judges and mentors" head={["Person", "Role", "Action"]} empty={!data?.length}>
        {(data ?? []).map((r) => {
          const p = r.profiles as unknown as { full_name: string; email: string };
          return <tr key={`${r.user_id}-${r.role}`}><td className={td}><p className="font-semibold">{p.full_name}</p><p className="text-xs text-muted-foreground">{p.email}</p></td><td className={td}><Badge tone={r.role === "super_admin" ? "programme" : "info"}>{humanize(r.role)}</Badge></td><td className={td}><ConfirmButton label="Remove" confirm={`Remove ${humanize(r.role)}?`} variant="danger" onConfirm={revokeRole.bind(null, r.user_id, r.role)} /></td></tr>;
        })}
      </DataTable>
    </>
  );
}
