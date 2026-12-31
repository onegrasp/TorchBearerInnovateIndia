import { PageTitle } from "@/components/dashboard/shell";
import { Card, CardBody, CardHeader, Notice } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/badge";
import { Input, Select, Textarea } from "@/components/ui/field";
import { DataTable, td } from "@/components/admin/table";
import { ActionForm } from "@/components/admin/forms";
import { MilestoneSelect, PaymentsToggle, RejectApplication } from "@/components/admin/programme-controls";
import { requireStaff } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { approveApplication, createBatch, updateParticipationFee } from "@/server/actions/admin";
import { formatDate, formatINR, humanize } from "@/lib/utils";

export default async function AdminProgramme() {
  await requireStaff("programme.manage");
  const supabase = await createClient();
  const [{ data: pkg }, { data: apps }, { data: enrolments }, { data: batches }] = await Promise.all([
    supabase.from("programme_packages").select("*").eq("is_active", true).limit(1).maybeSingle(),
    supabase.from("programme_applications").select("*, profiles!programme_applications_user_id_fkey(full_name, email)").order("created_at", { ascending: false }),
    supabase.from("programme_enrolments").select("*, profiles!programme_enrolments_user_id_fkey(full_name), programme_batches(name), programme_milestones(id, title, status, sort)").order("created_at", { ascending: false }),
    supabase.from("programme_batches").select("*").order("created_at", { ascending: false }),
  ]);
  const { data: fees } = await supabase.from("participation_fees").select("*").order("audience");
  const pending = (apps ?? []).filter((a) => a.status === "application");
  return (
    <>
      <PageTitle title="Torchbearer Programme" description="Applications, enrolments, batches and milestone tracking. Prices come from the package configuration, never from code." />
      {pkg && (
        <Card className="mb-6"><CardHeader title={pkg.name} description={`Fee ${formatINR(pkg.fee_paise)} · stated value ${formatINR(pkg.total_stated_value_paise)} · terms ${pkg.terms_version}`} action={<StatusBadge status={pkg.payments_enabled ? "active" : "pending"} label={pkg.payments_enabled ? "Payments on" : "Payments off"} />} />
          <CardBody className="space-y-3">{!pkg.payments_enabled && <Notice tone="warning">Payments stay off until OneGrasp confirms exact deliverables, duration, taxes, publication terms and refund policy.</Notice>}<PaymentsToggle packageId={pkg.id} enabled={pkg.payments_enabled} /></CardBody></Card>
      )}
      {!!fees?.length && (
        <Card className="mb-6"><CardHeader title="Registration fees" description="Individuals, institutions and investors pay at registration, per monthly programme, GST included." />
          <CardBody className="grid gap-6 md:grid-cols-3">
            {fees.map((f) => (
              <ActionForm key={f.audience} action={updateParticipationFee.bind(null, f.audience)} submit="Save" className="space-y-2 text-sm">
                <p className="font-semibold">{f.name}</p>
                <Input name="amount_rupees" type="number" min={1} defaultValue={f.amount_paise / 100} aria-label={`${f.name} amount in rupees`} />
                <label className="flex items-center gap-2"><input type="checkbox" name="payments_enabled" defaultChecked={f.payments_enabled} className="size-4" /> Accept online payments</label>
              </ActionForm>
            ))}
          </CardBody></Card>
      )}
      <h2 className="mb-3 text-lg font-semibold text-primary">Applications awaiting review ({pending.length})</h2>
      <div className="mb-8 grid gap-4 lg:grid-cols-2">
        {pending.length ? pending.map((a) => {
          const p = a.profiles as unknown as { full_name: string; email: string };
          return (
            <Card key={a.id}><CardBody className="space-y-3 text-sm">
              <div className="flex justify-between gap-2"><p className="font-semibold">{p.full_name}</p><span className="text-xs text-muted-foreground">{formatDate(a.created_at)} · {a.source === "ygic_referral" ? "YGIC referral" : "Direct"}</span></div>
              <p className="text-muted-foreground">{humanize(a.current_stage)} · prefers {humanize(a.preferred_mode ?? "either")}</p>
              <p className="whitespace-pre-line">{a.goals}</p>
              <ActionForm action={approveApplication.bind(null, a.id)} submit="Approve" variant="programme" className="grid gap-2 sm:grid-cols-2">
                <Select name="funding" aria-label="Funding" defaultValue="payment"><option value="payment">Pays the programme fee</option><option value="institution_sponsored">Institution sponsored</option><option value="scholarship">Scholarship</option><option value="concession">Concession (fee waived)</option></Select>
                <Select name="batch_id" aria-label="Batch" defaultValue=""><option value="">Assign batch later</option>{(batches ?? []).map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</Select>
                <Textarea name="note" rows={2} placeholder="Note to the applicant (optional)" aria-label="Note" className="sm:col-span-2" />
              </ActionForm>
              <RejectApplication id={a.id} />
            </CardBody></Card>
          );
        }) : <p className="text-sm text-muted-foreground">No applications waiting.</p>}
      </div>
      <h2 className="mb-3 text-lg font-semibold text-primary">Enrolments</h2>
      <DataTable caption="Enrolments" head={["Participant", "Batch", "Funding", "Status", "Milestones"]} empty={!enrolments?.length}>
        {(enrolments ?? []).map((e) => (
          <tr key={e.id}>
            <td className={td}><p className="font-semibold">{(e.profiles as unknown as { full_name: string }).full_name}</p><p className="text-xs text-muted-foreground">{formatDate(e.created_at)}</p></td>
            <td className={td}>{(e.programme_batches as unknown as { name: string } | null)?.name ?? "—"}</td>
            <td className={td}>{humanize(e.funding)}{e.price_paise ? ` · ${formatINR(e.price_paise)}` : ""}</td>
            <td className={td}><StatusBadge status={e.status} /></td>
            <td className={`${td} min-w-80`}><ul className="space-y-1.5">{[...((e.programme_milestones ?? []) as { id: string; title: string; status: string; sort: number }[])].sort((x, y) => x.sort - y.sort).map((m) => <li key={m.id} className="flex items-center justify-between gap-2 text-xs"><span>{m.title}</span><MilestoneSelect id={m.id} status={m.status} /></li>)}</ul></td>
          </tr>
        ))}
      </DataTable>
      {pkg && (
        <Card className="mt-8"><CardHeader title="Batches" /><CardBody className="space-y-4">
          <ul className="text-sm">{(batches ?? []).map((b) => <li key={b.id}>{b.name} · starts {formatDate(b.starts_on)} · {b.coordinator_name ?? "no coordinator"}</li>)}</ul>
          <ActionForm action={createBatch.bind(null, pkg.id)} submit="Create batch" className="grid gap-2 sm:grid-cols-3">
            <Input name="name" placeholder="Batch name, e.g. Hyderabad Feb 2027" aria-label="Batch name" />
            <Input name="starts_on" type="date" aria-label="Start date" />
            <Input name="capacity" type="number" placeholder="Capacity" aria-label="Capacity" />
            <Input name="coordinator_name" placeholder="Coordinator name" aria-label="Coordinator name" />
            <Input name="coordinator_email" placeholder="Coordinator email" aria-label="Coordinator email" />
          </ActionForm>
        </CardBody></Card>
      )}
    </>
  );
}
