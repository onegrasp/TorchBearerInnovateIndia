import Link from "next/link";
import { Upload } from "lucide-react";
import { PageTitle } from "@/components/dashboard/shell";
import { StatusBadge, Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Input } from "@/components/ui/field";
import { DataTable, td } from "@/components/admin/table";
import { StatusChanger, ConfirmButton } from "@/components/admin/forms";
import { requireStaff } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { setInstitutionStatus, toggleInstitutionActive } from "@/server/actions/admin";
import { INSTITUTION_TYPES, labelOf } from "@/lib/content";

export default async function AdminInstitutions({ searchParams }: { searchParams: Promise<{ view?: string; q?: string }> }) {
  await requireStaff("institutions.manage");
  const { view = "requests", q } = await searchParams;
  const supabase = await createClient();
  let query = supabase.from("institutions").select("*, institution_contacts(contact_role, name, designation, email, phone), dup:possible_duplicate_of(name)").order("updated_at", { ascending: false }).limit(200);
  if (view === "requests") query = query.in("onboarding_status", ["submitted", "under_review", "needs_information"]);
  else if (view === "approved") query = query.eq("onboarding_status", "approved");
  if (q) query = query.ilike("name", `%${q}%`);
  const { data } = await query;
  return (
    <>
      <PageTitle title="Institutions" description="The directory is a target list, not a whitelist. Imports never approve anyone automatically." action={<ButtonLink href="/admin/institutions/import" variant="outline"><Upload className="size-4" aria-hidden /> Bulk import</ButtonLink>} />
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <nav className="flex flex-wrap gap-2 text-sm" aria-label="View">{[["requests", "Onboarding requests"], ["approved", "Approved"], ["all", "Whole directory"]].map(([v, l]) => <Link key={v} href={`?view=${v}`} className={`rounded-full border px-3 py-1 font-semibold ${view === v ? "border-primary bg-primary text-white" : "border-border bg-white"}`}>{l}</Link>)}</nav>
        <form className="flex gap-2"><input type="hidden" name="view" value={view} /><Input name="q" defaultValue={q} placeholder="Search by name" className="h-9 py-1" aria-label="Search by name" /></form>
      </div>
      <DataTable caption="Institutions" head={["Institution", "Contacts", "Status", "Action"]} empty={!data?.length}>
        {(data ?? []).map((i) => {
          const contacts = (i.institution_contacts ?? []) as { contact_role: string; name: string; designation: string | null; email: string | null; phone: string | null }[];
          const dup = i.dup as unknown as { name: string } | null;
          return (
            <tr key={i.id} className={i.is_active ? "" : "opacity-60"}>
              <td className={td}><p className="font-semibold">{i.name}</p><p className="text-xs text-muted-foreground">{labelOf(INSTITUTION_TYPES, i.institution_type)} · {[i.district, i.state].filter(Boolean).join(", ")}</p>
                <div className="mt-1 flex flex-wrap gap-1">{i.source === "requested" && <Badge tone="programme">Requested via Other</Badge>}{i.in_target_list && <Badge tone="gold">Target list</Badge>}{dup && <Badge tone="warning">Possible duplicate of {dup.name}</Badge>}</div>
                {i.review_note && <p className="mt-1 text-xs text-muted-foreground">Details: {i.review_note}</p>}</td>
              <td className={td}>{contacts.map((c) => <p key={c.contact_role} className="text-xs"><span className="font-semibold capitalize">{c.contact_role.replace("_", " ")}:</span> {c.name}{c.designation ? `, ${c.designation}` : ""}{c.email ? ` · ${c.email}` : ""}{c.phone ? ` · ${c.phone}` : ""}</p>)}{i.official_email && <p className="text-xs">Official: {i.official_email}</p>}</td>
              <td className={td}><StatusBadge status={i.onboarding_status} /></td>
              <td className={`${td} min-w-72`}>
                {i.onboarding_status !== "not_onboarded" && <StatusChanger id={i.id} call={setInstitutionStatus} noteLabel="Note to the nodal officer (optional)" options={[{ value: "approved", label: "Approve", tone: "primary" }, { value: "needs_information", label: "Ask for info" }, { value: "rejected", label: "Reject", tone: "danger" }, ...(i.onboarding_status === "approved" ? [{ value: "suspended", label: "Suspend", tone: "danger" as const }] : [])]} />}
                <div className="mt-2"><ConfirmButton label={i.is_active ? "Deactivate" : "Reactivate"} confirm={i.is_active ? "Hide from directory?" : "Show in directory?"} onConfirm={toggleInstitutionActive.bind(null, i.id, !i.is_active)} /></div>
              </td>
            </tr>
          );
        })}
      </DataTable>
    </>
  );
}
