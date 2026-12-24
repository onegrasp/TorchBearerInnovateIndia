import { PageTitle } from "@/components/dashboard/shell";
import { Card, CardBody } from "@/components/ui/card";
import { InvestorPrefsForm } from "@/components/dashboard/investor-prefs-form";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export default async function InvestorProfilePage() {
  const v = await requireRole("investor", "/dashboard/investor/profile");
  const supabase = await createClient();
  const [{ data: ip }, { data: pref }] = await Promise.all([
    supabase.from("investor_profiles").select("*").eq("user_id", v.id).single(),
    supabase.from("investor_preferences").select("investment_range").eq("user_id", v.id).maybeSingle(),
  ]);
  return (
    <>
      <PageTitle title="Profile and preferences" description={`${ip?.organisation_name} · Organisation name and category changes go through investor relations.`} />
      <Card><CardBody><InvestorPrefsForm ip={ip} range={pref?.investment_range ?? ""} /></CardBody></Card>
    </>
  );
}
