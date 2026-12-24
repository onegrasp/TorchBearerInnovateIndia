import { PageTitle } from "@/components/dashboard/shell";
import { Card, CardBody } from "@/components/ui/card";
import { Input } from "@/components/ui/field";
import { ActionForm } from "@/components/admin/forms";
import { requireStaff } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { updateTarget } from "@/server/actions/admin";

export default async function TargetsPage() {
  await requireStaff("content.manage");
  const { data } = await (await createClient()).from("impact_targets").select("*").order("sort");
  return (
    <>
      <PageTitle title="Targets and results" description="Internal only. These figures are visible to OneGrasp staff and are never shown on the public website." />
      <div className="grid gap-4 md:grid-cols-2">
        {(data ?? []).map((t) => (
          <Card key={t.key}><CardBody>
            <p className="mb-3 font-semibold">{t.label}</p>
            <ActionForm action={updateTarget.bind(null, t.key)} className="grid grid-cols-2 items-end gap-3">
              <label className="text-xs font-semibold">Target<Input name="target_value" type="number" defaultValue={t.target_value} /></label>
              <label className="text-xs font-semibold">Actual result<Input name="actual_value" type="number" defaultValue={t.actual_value ?? ""} /></label>
              <label className="col-span-2 flex items-center gap-2 text-sm"><input type="checkbox" name="actual_verified" defaultChecked={t.actual_verified} className="size-4 accent-[#08132a]" /> Result is audited or verified</label>
            </ActionForm>
          </CardBody></Card>
        ))}
      </div>
    </>
  );
}
