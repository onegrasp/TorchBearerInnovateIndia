"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireViewer } from "@/lib/auth";
import { getActivePackage } from "@/lib/data/public";
import { getFee, getUpcomingMonths } from "@/lib/access";
import { createGatewayOrder, isLiveKey, paymentMode } from "@/lib/payments/razorpay";
import { startEnrolmentPayment, type CheckoutInit } from "@/server/actions/programme";

const CLOSED = "Online payment is not open yet. We'll let you know as soon as it is.";

function gatewayClosed() {
  const mode = paymentMode();
  return mode === "disabled" || (isLiveKey() && process.env.ALLOW_LIVE_PAYMENTS !== "yes");
}

/** Individual pays for the training: creates the enrolment if needed, then starts the normal enrolment checkout. */
export async function startTrainingPayment(termsVersion: string): Promise<CheckoutInit> {
  const viewer = await requireViewer();
  const supabase = await createClient();
  const [pkg, { data: me }] = await Promise.all([
    getActivePackage(),
    supabase.from("individual_profiles").select("user_id").eq("user_id", viewer.id).maybeSingle(),
  ]);
  if (!me) return { ok: false, message: "The training is for individual accounts." };
  // Checked before creating anything, so a closed gateway leaves no half-made records.
  if (!pkg?.payments_enabled || gatewayClosed()) return { ok: false, message: CLOSED };
  const { data: enrolmentId, error } = await createAdminClient().rpc("self_enrol", { _user_id: viewer.id, _package_id: pkg.id });
  if (error) return { ok: false, message: "We couldn't start the payment. Please try again." };
  revalidatePath("/dashboard", "layout");
  return startEnrolmentPayment(enrolmentId as string, termsVersion);
}

/**
 * Registration fee for one monthly YGIC, for individuals, institutions and investors.
 * The amount comes from the database, never the browser.
 */
export async function startRegistrationPayment(eventId: string, termsVersion: string): Promise<CheckoutInit> {
  const viewer = await requireViewer();
  const audience = viewer.audience;
  if (audience === "staff") return { ok: false, message: "Staff accounts don't pay a registration fee." };
  const supabase = await createClient();
  const month = (await getUpcomingMonths()).find((m) => m.id === eventId);
  if (!month) return { ok: false, message: "Choose an open month." };
  const { data: covered } = await supabase.rpc("my_seat", { _event_id: eventId });
  if (covered === true) return { ok: false, message: "You have already paid for this month." };

  const fee = await getFee(audience);
  if (!fee?.payments_enabled || gatewayClosed()) return { ok: false, message: CLOSED };
  if (fee.terms_version !== termsVersion) return { ok: false, message: "The terms have changed. Please reload and review them again." };

  const admin = createAdminClient();
  const { data: orders, error: readError } = await admin.from("orders").select("razorpay_order_id, amount_paise, status, snapshot").eq("user_id", viewer.id).eq("purpose", "event_registration");
  if (readError) return { ok: false, message: "We couldn't start the payment. Please try again." };
  await admin.from("consents").insert({ user_id: viewer.id, consent_type: "terms", granted: true, version: `registration:${termsVersion}` });
  await admin.from("profiles").update({ preferred_event_id: eventId }).eq("id", viewer.id);

  let orderId = orders?.find((o) => ["created", "attempted"].includes(o.status) && o.amount_paise === fee.amount_paise && (o.snapshot as { event_id?: string })?.event_id === eventId)?.razorpay_order_id;
  if (!orderId) {
    const receipt = `reg_${viewer.id.slice(0, 8)}_${Date.now().toString(36)}`;
    orderId = await createGatewayOrder(fee.amount_paise, fee.currency, receipt, { purpose: "event_registration", event_id: eventId });
    const { error } = await admin.from("orders").insert({
      user_id: viewer.id, purpose: "event_registration", amount_paise: fee.amount_paise, currency: fee.currency, razorpay_order_id: orderId, receipt, status: "attempted",
      snapshot: { name: `${fee.name}: ${month.name}`, event_id: eventId, audience, tax_rate_bps: fee.tax_rate_bps, tax_inclusive: true, terms_version: fee.terms_version },
    });
    if (error) return { ok: false, message: "We couldn't start the payment. Please try again." };
  }
  return { ok: true, mode: paymentMode() as "razorpay" | "simulator", keyId: process.env.RAZORPAY_KEY_ID, orderId, amount: fee.amount_paise, currency: fee.currency, name: viewer.fullName, email: viewer.email };
}
