import { PageTitle } from "@/components/dashboard/shell";
import { Card, CardHeader, Notice } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/badge";
import { Input } from "@/components/ui/field";
import { DataTable, td } from "@/components/admin/table";
import { ActionForm } from "@/components/admin/forms";
import { requireStaff } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { requestRefund } from "@/server/actions/admin";
import { paymentMode } from "@/lib/payments/razorpay";
import { formatDateTime, formatINR, humanize } from "@/lib/utils";

export default async function AdminPayments() {
  await requireStaff("payments.manage");
  const supabase = await createClient();
  const [{ data: orders }, { data: hooks }, { data: refunds }] = await Promise.all([
    supabase.from("orders").select("*, profiles!orders_user_id_fkey(full_name, email), payments(id, razorpay_payment_id, status, method, verified_via), invoices(invoice_number)").order("created_at", { ascending: false }).limit(200),
    supabase.from("payment_webhook_events").select("event_id, event_type, received_at, processed_at, processing_error").order("received_at", { ascending: false }).limit(20),
    supabase.from("refunds").select("*").order("created_at", { ascending: false }),
  ]);
  const mode = paymentMode();
  return (
    <>
      <PageTitle title="Payments and refunds" description="Enrolment activates only after the server verifies the payment or the webhook confirms it." />
      <div className="mb-6"><Notice tone={mode === "razorpay" ? "info" : "warning"} title={`Payment mode: ${mode === "razorpay" ? "Razorpay" : mode === "simulator" ? "local test simulator" : "disabled"}`}>{mode === "simulator" ? "No Razorpay keys are configured, so checkout uses the built-in test simulator. Add Razorpay test keys to switch." : mode === "razorpay" ? "Orders are created in Razorpay. Make sure the webhook points to /api/webhooks/razorpay." : "Payments are off."}</Notice></div>
      <DataTable caption="Orders" head={["Date", "Payer", "Amount", "Order", "Payment", "Invoice", "Refund"]} empty={!orders?.length}>
        {(orders ?? []).map((o) => {
          const p = o.profiles as unknown as { full_name: string; email: string };
          const pay = ((o.payments ?? []) as { id: string; razorpay_payment_id: string; status: string; method: string | null; verified_via: string }[]).find((x) => x.status === "captured") ?? (o.payments as { id: string; razorpay_payment_id: string; status: string; method: string | null; verified_via: string }[])?.[0];
          return (
            <tr key={o.id}>
              <td className={td}>{formatDateTime(o.created_at)}</td>
              <td className={td}><p className="font-semibold">{p.full_name}</p><p className="text-xs text-muted-foreground">{p.email}</p><p className="text-xs text-muted-foreground">{humanize(o.purpose)}</p></td>
              <td className={`${td} tabular-nums`}>{formatINR(o.amount_paise)}</td>
              <td className={td}><StatusBadge status={o.status} /><p className="mt-1 font-mono text-[0.65rem] text-muted-foreground">{o.razorpay_order_id}</p></td>
              <td className={td}>{pay ? <><StatusBadge status={pay.status} /><p className="mt-1 text-xs text-muted-foreground">{humanize(pay.verified_via)} · {pay.method}</p></> : "—"}</td>
              <td className={`${td} font-mono text-xs`}>{(o.invoices as unknown as { invoice_number: string } | null)?.invoice_number ?? "—"}</td>
              <td className={`${td} min-w-56`}>{pay?.status === "captured" && <ActionForm action={requestRefund.bind(null, pay.id)} submit="Request refund" className="space-y-1.5"><Input name="amount_rupees" type="number" placeholder="Amount ₹" aria-label="Refund amount in rupees" className="h-8 py-1" /><Input name="reason" placeholder="Reason" aria-label="Refund reason" className="h-8 py-1" /></ActionForm>}</td>
            </tr>
          );
        })}
      </DataTable>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card><CardHeader title="Recent webhook events" /><ul className="divide-y divide-border text-sm">{(hooks ?? []).map((h) => <li key={h.event_id} className="flex justify-between gap-3 px-5 py-2.5"><span className="font-mono text-xs">{h.event_type}</span><span className="text-xs text-muted-foreground">{h.processing_error ? `Error: ${h.processing_error}` : h.processed_at ? "processed" : "received"} · {formatDateTime(h.received_at)}</span></li>)}{!hooks?.length && <li className="px-5 py-4 text-muted-foreground">None yet.</li>}</ul></Card>
        <Card><CardHeader title="Refund requests" /><ul className="divide-y divide-border text-sm">{(refunds ?? []).map((r) => <li key={r.id} className="flex justify-between gap-3 px-5 py-2.5"><span>{formatINR(r.amount_paise)} · {r.reason}</span><StatusBadge status={r.status} /></li>)}{!refunds?.length && <li className="px-5 py-4 text-muted-foreground">None.</li>}</ul></Card>
      </div>
    </>
  );
}
