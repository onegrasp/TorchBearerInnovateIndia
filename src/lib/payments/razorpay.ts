import "server-only";
import crypto from "node:crypto";
import Razorpay from "razorpay";
import { createAdminClient } from "@/lib/supabase/admin";

const SIM_SECRET = "local-simulator-secret";

export function paymentMode(): "razorpay" | "simulator" | "disabled" {
  if (process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET) return "razorpay";
  if (process.env.NODE_ENV !== "production") return "simulator";
  return "disabled";
}

export function isLiveKey() {
  return (process.env.RAZORPAY_KEY_ID ?? "").startsWith("rzp_live_");
}

function secret() {
  return paymentMode() === "razorpay" ? process.env.RAZORPAY_KEY_SECRET! : SIM_SECRET;
}

export function signPayment(orderId: string, paymentId: string, key = secret()) {
  return crypto.createHmac("sha256", key).update(`${orderId}|${paymentId}`).digest("hex");
}

export function safeEqual(a: string, b: string) {
  const ab = Buffer.from(a); const bb = Buffer.from(b);
  return ab.length === bb.length && crypto.timingSafeEqual(ab, bb);
}

export function verifyCheckoutSignature(orderId: string, paymentId: string, signature: string) {
  return safeEqual(signPayment(orderId, paymentId), signature);
}

export function verifyWebhookSignature(rawBody: string, signature: string) {
  const s = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!s) return false;
  return safeEqual(crypto.createHmac("sha256", s).update(rawBody).digest("hex"), signature);
}

let client: Razorpay | null = null;
function rzp() {
  client ??= new Razorpay({ key_id: process.env.RAZORPAY_KEY_ID!, key_secret: process.env.RAZORPAY_KEY_SECRET! });
  return client;
}

export async function createGatewayOrder(amountPaise: number, currency: string, receipt: string, notes: Record<string, string>) {
  if (paymentMode() === "razorpay") {
    const o = await rzp().orders.create({ amount: amountPaise, currency, receipt, notes });
    return o.id as string;
  }
  return `order_sim_${crypto.randomBytes(8).toString("hex")}`;
}

export async function fetchGatewayPayment(paymentId: string): Promise<{ status: string; amount: number; method?: string; order_id?: string }> {
  if (paymentMode() === "razorpay") {
    const p = await rzp().payments.fetch(paymentId);
    return { status: p.status as string, amount: Number(p.amount), method: p.method as string, order_id: p.order_id as string };
  }
  return { status: "captured", amount: -1, method: "simulator" };
}

/**
 * Idempotently records a captured payment for an order and activates the linked enrolment.
 * Called after checkout signature verification, from the webhook, and from reconciliation.
 */
export async function settleOrder(params: { razorpayOrderId: string; razorpayPaymentId: string; status: string; amountPaise: number; method?: string; via: "checkout_signature" | "webhook" | "reconciliation"; raw?: unknown }) {
  const db = createAdminClient();
  // Every write is checked: a failure must throw so the webhook returns 500 and Razorpay retries.
  const must = <T extends { error: { message: string } | null }>(r: T) => {
    if (r.error) throw new Error(r.error.message);
    return r;
  };
  const { data: order } = must(await db.from("orders").select("*").eq("razorpay_order_id", params.razorpayOrderId).maybeSingle());
  if (!order) return { ok: false, reason: "order_not_found" };
  if (params.amountPaise > 0 && params.amountPaise !== order.amount_paise) {
    await db.from("audit_logs").insert({ action: "payment.amount_mismatch", entity: "orders", entity_id: order.id, details: { expected: order.amount_paise, got: params.amountPaise } });
    return { ok: false, reason: "amount_mismatch" };
  }
  const paymentStatus = params.status === "captured" ? "captured" : params.status === "authorized" ? "authorized" : params.status === "failed" ? "failed" : "pending";
  // Late or out-of-order events must not downgrade a captured or refunded payment.
  const { data: prior } = must(await db.from("payments").select("status").eq("razorpay_payment_id", params.razorpayPaymentId).maybeSingle());
  const settled = ["captured", "refunded", "partially_refunded"].includes(prior?.status ?? "");
  if (settled && (prior!.status !== "captured" || paymentStatus !== "captured")) return { ok: true };
  must(await db.from("payments").upsert({
    order_id: order.id, razorpay_payment_id: params.razorpayPaymentId, status: paymentStatus,
    amount_paise: order.amount_paise, method: params.method ?? null, verified_via: params.via, raw: (params.raw ?? {}) as object, updated_at: new Date().toISOString(),
  }, { onConflict: "razorpay_payment_id" }));

  if (paymentStatus === "failed") {
    if (order.status !== "paid") must(await db.from("orders").update({ status: "failed", updated_at: new Date().toISOString() }).eq("id", order.id));
    return { ok: false, reason: "failed" };
  }
  if (paymentStatus !== "captured") return { ok: true, pending: true };

  if (order.status !== "paid") must(await db.from("orders").update({ status: "paid", updated_at: new Date().toISOString() }).eq("id", order.id));
  // Run on every captured delivery so a retry finishes whatever an earlier attempt missed.
  // activate_enrolment is a no-op once active; invoices.order_id is unique.
  if (order.enrolment_id) must(await db.rpc("activate_enrolment", { _enrolment_id: order.enrolment_id, _reason: `payment ${params.razorpayPaymentId} via ${params.via}` }));
  // Member ID pass, ticket for the chosen month and receipt email. Safe to repeat.
  if (order.purpose === "event_registration") must(await db.rpc("fulfil_event_order", { _order_id: order.id }));
  const { data: existing } = must(await db.from("invoices").select("id").eq("order_id", order.id).maybeSingle());
  if (!existing) {
    const snap = order.snapshot as { tax_rate_bps?: number; tax_inclusive?: boolean; name?: string };
    const rate = snap.tax_rate_bps ?? 0;
    const tax = rate ? Math.round(snap.tax_inclusive === false ? (order.amount_paise * rate) / 10000 : order.amount_paise - order.amount_paise / (1 + rate / 10000)) : 0;
    const { data: seq } = must(await db.rpc("next_invoice_number"));
    const { error } = await db.from("invoices").insert({
      invoice_number: seq as string, order_id: order.id, user_id: order.user_id, amount_paise: order.amount_paise, tax_paise: tax,
      line_items: [{ description: snap.name ?? "Torchbearer Programme", amount_paise: order.amount_paise }],
    });
    if (error?.code === "23505") return { ok: true }; // a concurrent delivery issued it
    must({ error });
    const home = order.purpose === "programme_enrolment" ? null : "/dashboard/pass";
    await db.from("notifications").insert({ user_id: order.user_id, title: "Payment received", body: home ? `${snap.name ?? "Your fee"} is paid. Your ID pass is ready.` : "Your Torchbearer Programme enrolment is now active.", link: home ?? "/dashboard/individual/programme" });
  }
  return { ok: true };
}
