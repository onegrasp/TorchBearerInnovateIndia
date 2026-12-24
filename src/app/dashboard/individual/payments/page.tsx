import { Receipt } from "lucide-react";
import { PageTitle } from "@/components/dashboard/shell";
import { Card, EmptyState } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/badge";
import { requireViewer } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { formatDateTime, formatINR, humanize } from "@/lib/utils";

export default async function PaymentsPage() {
  const viewer = await requireViewer();
  const supabase = await createClient();
  const [{ data: orders }, { data: invoices }] = await Promise.all([
    supabase.from("orders").select("id, purpose, amount_paise, status, receipt, created_at").eq("user_id", viewer.id).order("created_at", { ascending: false }),
    supabase.from("invoices").select("invoice_number, order_id, amount_paise, issued_at").eq("user_id", viewer.id),
  ]);
  const inv = new Map((invoices ?? []).map((i) => [i.order_id, i]));
  return (
    <>
      <PageTitle title="Payments" description="Your orders, payments and receipts." />
      {orders?.length ? (
        <Card className="overflow-x-auto">
          <table className="w-full text-sm">
            <caption className="sr-only">Your payments</caption>
            <thead className="border-b border-border text-left text-xs uppercase tracking-wider text-subtle-foreground"><tr><th className="px-5 py-3">Date</th><th className="px-5 py-3">For</th><th className="px-5 py-3">Amount</th><th className="px-5 py-3">Status</th><th className="px-5 py-3">Receipt</th></tr></thead>
            <tbody className="divide-y divide-border">{orders.map((o) => (
              <tr key={o.id}><td className="px-5 py-3">{formatDateTime(o.created_at)}</td><td className="px-5 py-3">{humanize(o.purpose)}</td><td className="px-5 py-3 tabular-nums">{formatINR(o.amount_paise)}</td><td className="px-5 py-3"><StatusBadge status={o.status} /></td><td className="px-5 py-3 font-mono text-xs">{inv.get(o.id)?.invoice_number ?? "—"}</td></tr>
            ))}</tbody>
          </table>
        </Card>
      ) : <EmptyState icon={<Receipt className="size-5" />} title="No payments" body="Registration and most events are free. Programme payments will appear here." />}
    </>
  );
}
