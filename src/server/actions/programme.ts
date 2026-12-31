"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireViewer } from "@/lib/auth";
import { flushEmailSoon } from "@/lib/email/flush";
import { createGatewayOrder, fetchGatewayPayment, isLiveKey, paymentMode, settleOrder, signPayment, verifyCheckoutSignature } from "@/lib/payments/razorpay";

type R = { ok: boolean; message?: string; fieldErrors?: Record<string, string> } | null;

const appSchema = z.object({
  package_id: z.string().uuid(),
  goals: z.string().trim().min(20, "Tell us a little more about what you want from the programme").max(2000),
  current_stage: z.enum(["no_idea", "rough_idea", "developing_idea", "ygic_participant"], { error: "Choose where you are today" }),
  preferred_mode: z.enum(["online", "in_person", "either"]).default("either"),
});

export async function applyToProgramme(_prev: R, fd: FormData): Promise<R> {
  const viewer = await requireViewer();
  const parsed = appSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) {
    const fe: Record<string, string> = {}; parsed.error.issues.forEach((i) => { fe[String(i.path[0])] ??= i.message; });
    return { ok: false, fieldErrors: fe };
  }
  const supabase = await createClient();
  const { error } = await supabase.from("programme_applications").insert({ ...parsed.data, user_id: viewer.id, source: "direct" });
  if (error) return { ok: false, message: error.code === "23505" ? "You already have an open application." : error.message };
  revalidatePath("/dashboard/individual/programme");
  return { ok: true };
}

export async function respondRecommendation(id: string, response: "accepted" | "declined" | "clarification_requested", note: string) {
  await requireViewer();
  const supabase = await createClient();
  const { error } = await supabase.rpc("respond_to_recommendation", { _id: id, _response: response, _note: note || null });
  revalidatePath("/dashboard/individual/programme");
  return { ok: !error, message: error?.message };
}

export type CheckoutInit = { ok: boolean; message?: string; mode?: "razorpay" | "simulator"; keyId?: string; orderId?: string; amount?: number; currency?: string; name?: string; email?: string };

/** Creates (or reuses) an order for an enrolment awaiting payment. Price comes from the enrolment snapshot, never the browser. */
export async function startEnrolmentPayment(enrolmentId: string, termsVersion: string): Promise<CheckoutInit> {
  const viewer = await requireViewer();
  const mode = paymentMode();
  if (mode === "disabled") return { ok: false, message: "Online payment is not available yet." };
  if (isLiveKey() && process.env.ALLOW_LIVE_PAYMENTS !== "yes") return { ok: false, message: "Live payments are switched off." };
  const supabase = await createClient();
  const { data: e } = await supabase.from("programme_enrolments").select("id, status, price_paise, currency, package_snapshot, package_id, programme_packages(payments_enabled)").eq("id", enrolmentId).eq("user_id", viewer.id).maybeSingle();
  if (!e || e.status !== "awaiting_payment") return { ok: false, message: "This enrolment isn't awaiting payment." };
  const pkg = e.programme_packages as unknown as { payments_enabled: boolean } | null;
  if (!pkg?.payments_enabled) return { ok: false, message: "Payments for this programme open once OneGrasp confirms the final terms. We'll notify you." };
  const snap = e.package_snapshot as { terms_version?: string; name?: string };
  if (snap.terms_version !== termsVersion) return { ok: false, message: "The terms have changed. Please reload and review them again." };

  const admin = createAdminClient();
  await admin.from("consents").insert({ user_id: viewer.id, consent_type: "terms", granted: true, version: `programme:${termsVersion}` });
  const { data: existing } = await admin.from("orders").select("razorpay_order_id, amount_paise, currency").eq("enrolment_id", enrolmentId).in("status", ["created", "attempted"]).maybeSingle();
  let orderId = existing?.razorpay_order_id;
  if (!orderId) {
    const receipt = `enr_${enrolmentId.slice(0, 8)}_${Date.now().toString(36)}`;
    orderId = await createGatewayOrder(e.price_paise, e.currency, receipt, { enrolment_id: enrolmentId });
    const { error } = await admin.from("orders").insert({
      user_id: viewer.id, purpose: "programme_enrolment", enrolment_id: enrolmentId, amount_paise: e.price_paise, currency: e.currency,
      razorpay_order_id: orderId, receipt, status: "attempted", snapshot: e.package_snapshot,
    });
    if (error) return { ok: false, message: "We couldn't start the payment. Please try again." };
  }
  return { ok: true, mode: mode as "razorpay" | "simulator", keyId: process.env.RAZORPAY_KEY_ID, orderId, amount: e.price_paise, currency: e.currency, name: viewer.fullName, email: viewer.email };
}

const verifySchema = z.object({ razorpay_order_id: z.string().min(5), razorpay_payment_id: z.string().min(5), razorpay_signature: z.string().min(10) });

export async function verifyEnrolmentPayment(input: z.infer<typeof verifySchema>) {
  const viewer = await requireViewer();
  const p = verifySchema.safeParse(input);
  if (!p.success) return { ok: false, message: "Invalid payment response." };
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = p.data;
  if (!verifyCheckoutSignature(razorpay_order_id, razorpay_payment_id, razorpay_signature)) return { ok: false, message: "We couldn't verify this payment. If money was taken, it will be reconciled automatically." };
  const admin = createAdminClient();
  const { data: order } = await admin.from("orders").select("user_id, purpose").eq("razorpay_order_id", razorpay_order_id).maybeSingle();
  if (!order || order.user_id !== viewer.id) return { ok: false, message: "Order not found." };
  // Confirm with the gateway rather than trusting the browser.
  let res: Awaited<ReturnType<typeof settleOrder>>;
  try {
    const g = await fetchGatewayPayment(razorpay_payment_id);
    res = await settleOrder({ razorpayOrderId: razorpay_order_id, razorpayPaymentId: razorpay_payment_id, status: g.status, amountPaise: g.amount, method: g.method, via: "checkout_signature" });
  } catch (e) {
    console.error("payment settlement failed", e);
    return { ok: false, message: "We couldn't confirm your payment yet. If money was taken, don't pay again; contact support if it isn't shown as paid." };
  }
  flushEmailSoon();
  revalidatePath("/dashboard", "layout");
  if (!res.ok) return { ok: false, message: "The payment did not go through." };
  return { ok: true, pending: "pending" in res && res.pending, message: "pending" in res && res.pending ? "Payment authorised. We'll confirm shortly." : order.purpose === "programme_enrolment" ? "Payment received. Your enrolment is active." : "Payment received. Your ID pass is ready." };
}

/** Local test simulator only: produces a correctly signed payment response without any gateway. */
export async function simulatePayment(orderId: string, outcome: "success" | "failure") {
  if (paymentMode() !== "simulator") return { ok: false, message: "Simulator is off." };
  await requireViewer();
  const paymentId = `pay_sim_${Date.now().toString(36)}`;
  if (outcome === "failure") {
    await settleOrder({ razorpayOrderId: orderId, razorpayPaymentId: paymentId, status: "failed", amountPaise: -1, method: "simulator", via: "checkout_signature" });
    return { ok: false, message: "Test payment failed. Nothing was activated. You can try again." };
  }
  return verifyEnrolmentPayment({ razorpay_order_id: orderId, razorpay_payment_id: paymentId, razorpay_signature: signPayment(orderId, paymentId) });
}
