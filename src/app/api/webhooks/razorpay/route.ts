import { NextResponse, type NextRequest } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { settleOrder, verifyWebhookSignature } from "@/lib/payments/razorpay";
import { flushEmailSoon } from "@/lib/email/flush";

/** Razorpay webhook: signature-verified, stored once per event id (idempotent), then reconciled. */
export async function POST(req: NextRequest) {
  const raw = await req.text();
  const signature = req.headers.get("x-razorpay-signature") ?? "";
  if (!verifyWebhookSignature(raw, signature)) return NextResponse.json({ error: "invalid signature" }, { status: 401 });
  const eventId = req.headers.get("x-razorpay-event-id") || `noid_${Date.now()}`;
  const payload = JSON.parse(raw);
  const db = createAdminClient();
  const { error: insertError } = await db.from("payment_webhook_events").insert({ event_id: eventId, event_type: payload.event, payload });
  if (insertError?.code === "23505") {
    // Skip only events that finished; a redelivery of a failed one must run again.
    const { data: seen } = await db.from("payment_webhook_events").select("processed_at").eq("event_id", eventId).maybeSingle();
    if (seen?.processed_at) return NextResponse.json({ status: "duplicate" });
  } else if (insertError) {
    return NextResponse.json({ status: "error" }, { status: 500 });
  }
  try {
    const p = payload?.payload?.payment?.entity;
    if (p && ["payment.captured", "payment.authorized", "payment.failed", "order.paid"].includes(payload.event)) {
      await settleOrder({ razorpayOrderId: p.order_id, razorpayPaymentId: p.id, status: p.status, amountPaise: Number(p.amount), method: p.method, via: "webhook", raw: p });
    }
    await db.from("payment_webhook_events").update({ processed_at: new Date().toISOString(), processing_error: null }).eq("event_id", eventId);
  } catch (e) {
    await db.from("payment_webhook_events").update({ processing_error: String(e) }).eq("event_id", eventId);
    return NextResponse.json({ status: "error" }, { status: 500 });
  }
  flushEmailSoon();
  return NextResponse.json({ status: "ok" });
}
