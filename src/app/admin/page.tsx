import Link from "next/link";
import { PageTitle } from "@/components/dashboard/shell";
import { Card, CardBody, CardHeader, MetricCard, Notice } from "@/components/ui/card";
import { requireStaff } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { formatINR, formatNumber } from "@/lib/utils";

type O = Record<string, number>;

export default async function AdminOverview() {
  const v = await requireStaff();
  if (!v.can("reports.read")) return <Notice tone="info">Use the menu to open the areas you manage.</Notice>;
  const supabase = await createClient();
  const [{ data }, { data: targets }] = await Promise.all([supabase.rpc("admin_overview"), supabase.from("impact_targets").select("*").order("sort")]);
  const o = (data ?? {}) as O;
  const queue = [
    { n: o.investors_pending, t: "investors to verify", href: "/admin/investors" },
    { n: o.institutions_pending, t: "institutions to review", href: "/admin/institutions" },
    { n: o.projects_screening, t: "projects to screen", href: "/admin/projects?status=submitted" },
    { n: o.open_tickets, t: "open support tickets", href: "/admin/support" },
  ].filter((q) => q.n > 0);
  return (
    <>
      <PageTitle title="Overview" description="Live counts from the database. Targets are shown separately from actual results." />
      <Card className="mb-8"><CardHeader title="Needs attention" />
        <CardBody>{queue.length ? <ul className="flex flex-wrap gap-3">{queue.map((q) => <li key={q.t}><Link href={q.href} className="inline-flex items-center gap-2 rounded-full border border-[#efd9a8] bg-warning-soft px-4 py-2 text-sm font-semibold text-warning hover:underline"><span className="tabular-nums">{q.n}</span> {q.t}</Link></li>)}</ul> : <p className="text-sm text-muted-foreground">Nothing waiting. Good work.</p>}</CardBody>
      </Card>
      <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-subtle-foreground">Registrations</h2>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <MetricCard label="Individuals" value={formatNumber(o.individuals ?? 0)} hint={`${o.minors_pending_consent ?? 0} minors awaiting guardian consent`} />
        <MetricCard label="Investors" value={formatNumber(o.investors ?? 0)} hint={`${o.investors_verified ?? 0} verified`} />
        <MetricCard label="Institutions onboarded" value={formatNumber(o.institutions_onboarded ?? 0)} hint={`${o.institutions_directory ?? 0} in directory`} />
        <MetricCard label="Event registrations" value={formatNumber(o.event_registrations ?? 0)} hint={`${o.event_attended ?? 0} attended`} />
      </div>
      <h2 className="mb-3 mt-8 text-sm font-semibold uppercase tracking-wider text-subtle-foreground">YGIC and programme</h2>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <MetricCard label="Innovation submissions" value={formatNumber(o.projects_total ?? 0)} hint={`${o.projects_screening ?? 0} in screening`} tone="gold" />
        <MetricCard label="Shortlisted or beyond" value={formatNumber(o.projects_shortlisted ?? 0)} tone="gold" />
        <MetricCard label="Programme applications" value={formatNumber(o.programme_applications ?? 0)} hint={`${o.enrolments_active ?? 0} active enrolments`} tone="programme" />
        <MetricCard label="Payments captured" value={formatINR(o.payments_captured_paise ?? 0)} hint={`${o.certificates ?? 0} certificates · ${o.introductions ?? 0} investor requests`} tone="programme" />
      </div>
      <Card className="mt-8"><CardHeader title="Internal targets (staff only, never shown publicly)" action={<Link href="/admin/targets" className="text-sm font-semibold text-primary underline">Update</Link>} />
        <ul className="divide-y divide-border">{(targets ?? []).map((t) => (
          <li key={t.key} className="grid grid-cols-[1fr_auto_auto] items-center gap-6 px-5 py-3 text-sm">
            <span>{t.label}</span><span className="tabular-nums text-muted-foreground">Target {formatNumber(t.target_value)}</span>
            <span className="w-32 text-right tabular-nums font-semibold">{t.actual_value != null ? `${formatNumber(t.actual_value)}${t.actual_verified ? " ✓ verified" : " (unverified)"}` : "No result yet"}</span>
          </li>))}</ul>
      </Card>
    </>
  );
}
