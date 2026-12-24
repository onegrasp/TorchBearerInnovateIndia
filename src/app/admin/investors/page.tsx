import { PageTitle } from "@/components/dashboard/shell";
import { StatusBadge } from "@/components/ui/badge";
import { DataTable, td } from "@/components/admin/table";
import { StatusChanger } from "@/components/admin/forms";
import { requireStaff } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { setInvestorStatus } from "@/server/actions/admin";
import { INVESTOR_CATEGORIES, labelOf } from "@/lib/content";
import { formatDate } from "@/lib/utils";

export default async function AdminInvestors({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  await requireStaff("investors.manage");
  const { status } = await searchParams;
  const supabase = await createClient();
  let q = supabase.from("investor_profiles").select("*, profiles!investor_profiles_user_id_fkey(full_name, email, mobile), investor_preferences(investment_range)").order("created_at", { ascending: false });
  if (status) q = q.eq("verification_status", status);
  const { data } = await q;
  return (
    <>
      <PageTitle title="Investors" description="Verify identity before giving access to projects. Each decision is logged and the investor is notified." />
      <nav className="mb-4 flex flex-wrap gap-2 text-sm" aria-label="Filter">{[["", "All"], ["pending", "Pending"], ["needs_information", "Needs info"], ["verified", "Verified"], ["rejected", "Rejected"]].map(([v, l]) => <a key={v} href={v ? `?status=${v}` : "?"} className={`rounded-full border px-3 py-1 font-semibold ${status === v || (!status && !v) ? "border-primary bg-primary text-white" : "border-border bg-white"}`}>{l}</a>)}</nav>
      <DataTable caption="Investors" head={["Organisation", "Contact", "Interests", "Status", "Decision"]} empty={!data?.length}>
        {(data ?? []).map((i) => {
          const p = i.profiles as unknown as { full_name: string; email: string; mobile: string | null };
          const pref = i.investor_preferences as unknown as { investment_range: string | null } | null;
          return (
            <tr key={i.user_id}>
              <td className={td}><p className="font-semibold">{i.organisation_name}</p><p className="text-xs text-muted-foreground">{labelOf(INVESTOR_CATEGORIES, i.category)} · {i.country}</p>{i.website && <a href={i.website} target="_blank" rel="noreferrer noopener" className="text-xs text-primary underline">{i.website}</a>}<p className="text-xs text-subtle-foreground">Registered {formatDate(i.created_at)}</p></td>
              <td className={td}><p>{p.full_name}</p><p className="text-xs text-muted-foreground">{i.designation}</p><p className="text-xs">{p.email}</p><p className="text-xs">{p.mobile}</p></td>
              <td className={td}><p className="text-xs">{i.sectors.join(", ") || "—"}</p><p className="text-xs text-muted-foreground">{i.engagement_types.join(", ")}</p>{pref?.investment_range && <p className="text-xs">Range: {pref.investment_range}</p>}</td>
              <td className={td}><StatusBadge status={i.verification_status} /></td>
              <td className={`${td} min-w-72`}><StatusChanger id={i.user_id} call={setInvestorStatus} noteLabel="Note to the investor (optional)" options={[{ value: "verified", label: "Verify", tone: "primary" }, { value: "needs_information", label: "Ask for info" }, { value: "rejected", label: "Reject", tone: "danger" }]} /></td>
            </tr>
          );
        })}
      </DataTable>
    </>
  );
}
