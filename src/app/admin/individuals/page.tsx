import { PageTitle } from "@/components/dashboard/shell";
import { StatusBadge } from "@/components/ui/badge";
import { Input } from "@/components/ui/field";
import { DataTable, td } from "@/components/admin/table";
import { requireStaff } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { INDIVIDUAL_CATEGORIES, labelOf } from "@/lib/content";
import { formatDate } from "@/lib/utils";

export default async function AdminIndividuals({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  await requireStaff("individuals.read");
  const { q } = await searchParams;
  const supabase = await createClient();
  let query = supabase.from("individual_profiles").select("user_id, category, subcategory, is_minor, guardian_consent_status, has_idea, district, state, created_at, profiles!individual_profiles_user_id_fkey(full_name, email), institutions(name)").order("created_at", { ascending: false }).limit(200);
  if (q) query = query.ilike("profiles.full_name", `%${q}%`);
  const { data } = await query;
  const rows = (data ?? []).filter((r) => r.profiles);
  return (
    <>
      <PageTitle title="Individuals" description="Access to this list is logged. Minors' details are visible only to staff with this permission." action={<form><Input name="q" defaultValue={q} placeholder="Search by name" aria-label="Search by name" className="h-9 py-1" /></form>} />
      <DataTable caption="Individuals" head={["Name", "Category", "Location", "Institution", "Has idea", "Guardian consent", "Joined"]} empty={!rows.length}>
        {rows.map((r) => {
          const p = r.profiles as unknown as { full_name: string; email: string };
          return (
            <tr key={r.user_id}>
              <td className={td}><p className="font-semibold">{p.full_name}</p><p className="text-xs text-muted-foreground">{p.email}</p></td>
              <td className={td}>{labelOf(INDIVIDUAL_CATEGORIES, r.category)}{r.subcategory ? ` · ${r.subcategory}` : ""}</td>
              <td className={td}>{[r.district, r.state].filter(Boolean).join(", ")}</td>
              <td className={td}>{(r.institutions as unknown as { name: string } | null)?.name ?? "—"}</td>
              <td className={`${td} capitalize`}>{r.has_idea}</td>
              <td className={td}>{r.is_minor ? <StatusBadge status={r.guardian_consent_status} /> : "Adult"}</td>
              <td className={td}>{formatDate(r.created_at)}</td>
            </tr>
          );
        })}
      </DataTable>
    </>
  );
}
