import Link from "next/link";
import { PageTitle } from "@/components/dashboard/shell";
import { Card, CardBody, CardHeader, Notice } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/badge";
import { PayButton } from "@/components/dashboard/pay-button";
import { TrainingFee } from "@/components/dashboard/training-fee";
import { ApplyForm, RecommendationResponse } from "@/components/dashboard/programme-forms";
import { requireViewer } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { startEnrolmentPayment } from "@/server/actions/programme";
import { getActivePackage } from "@/lib/data/public";
import { formatDate, formatINR, humanize } from "@/lib/utils";

export default async function MyProgrammePage() {
  const viewer = await requireViewer();
  const supabase = await createClient();
  const [pkg, { data: apps }, { data: enrolment }, { data: recs }] = await Promise.all([
    getActivePackage(),
    supabase.from("programme_applications").select("*").eq("user_id", viewer.id).order("created_at", { ascending: false }),
    supabase.from("programme_enrolments").select("*, programme_batches(name, starts_on, coordinator_name, coordinator_email), programme_milestones(id, component_code, title, status, note, due_on, sort)").eq("user_id", viewer.id).order("created_at", { ascending: false }).limit(1).maybeSingle(),
    supabase.from("programme_recommendations").select("*").eq("user_id", viewer.id).order("created_at", { ascending: false }),
  ]);
  const openApp = apps?.find((a) => ["application", "approved"].includes(a.status));
  const snap = enrolment?.package_snapshot as { name: string; terms_version: string; components: { code: string; name: string }[] } | undefined;
  const milestones = [...((enrolment?.programme_milestones as { id: string; title: string; status: string; note: string | null; due_on: string | null; sort: number }[]) ?? [])].sort((a, b) => a.sort - b.sort);
  const batch = enrolment?.programme_batches as { name: string; starts_on: string | null; coordinator_name: string | null; coordinator_email: string | null } | null;

  return (
    <>
      <PageTitle title="Torchbearer Programme" description="Optional, structured support from strengths to investor readiness." />
      {!enrolment && <TrainingFee userId={viewer.id} />}
      <div className="space-y-6">
        {recs?.filter((r) => ["recommended", "clarification_requested"].includes(r.status)).map((r) => (
          <Card key={r.id} className="border-[#ecc8d0]">
            <CardHeader title="An optional recommendation from the YGIC team" description="This is a suggestion, not a requirement. Declining won't affect your YGIC results." />
            <CardBody className="space-y-4"><p className="text-muted-foreground">{r.reason}</p><RecommendationResponse id={r.id} /></CardBody>
          </Card>
        ))}

        {enrolment ? (
          <>
            <Card>
              <CardHeader title={snap?.name ?? "Your enrolment"} action={<StatusBadge status={enrolment.status} />} />
              <CardBody className="grid gap-4 text-sm sm:grid-cols-3">
                <p><span className="block text-xs font-semibold uppercase tracking-wider text-subtle-foreground">Batch</span>{batch?.name ?? "To be assigned"}</p>
                <p><span className="block text-xs font-semibold uppercase tracking-wider text-subtle-foreground">Coordinator</span>{batch?.coordinator_name ?? "To be assigned"}</p>
                <p><span className="block text-xs font-semibold uppercase tracking-wider text-subtle-foreground">Funding</span>{humanize(enrolment.funding)}{enrolment.price_paise ? ` · ${formatINR(enrolment.price_paise)}` : ""}</p>
              </CardBody>
            </Card>
            {enrolment.status === "awaiting_payment" && (
              <Card className="border-[#ecc8d0]">
                <CardHeader title="Review and pay to activate" description="Your enrolment becomes active only after the payment is confirmed by our payment provider." />
                <CardBody className="space-y-4">
                  <ul className="grid gap-2 text-sm sm:grid-cols-2">{snap?.components.map((c) => <li key={c.code} className="rounded-md border border-border px-3 py-2">{c.name}</li>)}</ul>
                  <p className="text-sm text-muted-foreground">Read the <Link href="/terms" className="underline">terms</Link>, <Link href="/privacy" className="underline">privacy notice</Link> and <Link href="/refund-policy" className="underline">refund policy</Link> (version {snap?.terms_version}).</p>
                  <PayButton start={startEnrolmentPayment.bind(null, enrolment.id, snap?.terms_version ?? "")} description="Torchbearer Programme enrolment" amountLabel={formatINR(enrolment.price_paise)} />
                </CardBody>
              </Card>
            )}
            {milestones.length > 0 && (
              <Card>
                <CardHeader title="Your milestones" description="Each component's status, updated by your programme team." />
                <ul className="divide-y divide-border">{milestones.map((m) => (
                  <li key={m.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
                    <div><p className="font-semibold">{m.title}</p>{m.note && <p className="text-sm text-muted-foreground">{m.note}</p>}{m.due_on && <p className="text-xs text-subtle-foreground">Due {formatDate(m.due_on)}</p>}</div>
                    <StatusBadge status={m.status} />
                  </li>))}</ul>
              </Card>
            )}
          </>
        ) : openApp ? (
          <Card>
            <CardHeader title="Your application" action={<StatusBadge status={openApp.status} />} />
            <CardBody className="space-y-2 text-sm text-muted-foreground"><p>Sent {formatDate(openApp.created_at)} · {openApp.source === "ygic_referral" ? "From a YGIC recommendation" : "Direct application"}</p><p>The programme team will contact you for a short orientation and then confirm your package, batch and terms.</p></CardBody>
          </Card>
        ) : pkg ? (
          <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
            <Card>
              <CardHeader title="What's included" description={`Special fee ${formatINR(pkg.fee_paise)} per student · stated value ${formatINR(pkg.total_stated_value_paise)}`} />
              <ul className="divide-y divide-border">{pkg.package_components.map((c) => <li key={c.code} className="flex justify-between gap-3 px-5 py-3 text-sm"><span className="font-semibold">{c.name}</span><span className="tabular-nums text-programme">{formatINR(c.stated_value_paise)}</span></li>)}</ul>
              <CardBody><Link href="/torchbearer-programme" className="text-sm font-semibold text-primary underline">Full programme details</Link></CardBody>
            </Card>
            <Card><CardHeader title="Prefer to talk first?" description="Apply without paying, and the team will contact you." /><CardBody><ApplyForm packageId={pkg.id} /></CardBody></Card>
          </div>
        ) : <Notice tone="info">The programme isn't open for applications right now.</Notice>}
      </div>
    </>
  );
}
