"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireViewer } from "@/lib/auth";
import { getActivePackage } from "@/lib/data/public";
import { getMyInstitution } from "@/lib/data/institution";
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
    supabase.from("individual_profiles").select("is_minor, guardian_consent_status").eq("user_id", viewer.id).maybeSingle(),
  ]);
  if (!me) return { ok: false, message: "The training is for individual accounts." };
  if (me.is_minor && me.guardian_consent_status !== "granted") return { ok: false, message: "A parent or guardian needs to give consent before you can pay." };
  // Checked before creating anything, so a closed gateway leaves no half-made records.
  if (!pkg?.payments_enabled || gatewayClosed()) return { ok: false, message: CLOSED };
  const { data: enrolmentId, error } = await createAdminClient().rpc("self_enrol", { _user_id: viewer.id, _package_id: pkg.id });
  if (error) return { ok: false, message: "We couldn't start the payment. Please try again." };
  revalidatePath("/dashboard", "layout");
  return startEnrolmentPayment(enrolmentId as string, termsVersion);
}

/** Institution hosting fee or investor participation fee. Amount comes from the database, never the browser. */
export async function startFeePayment(termsVersion: string): Promise<CheckoutInit> {
  const viewer = await requireViewer();
  const supabase = await createClient();

  let audience: "institution" | "investor";
  let institutionId: string | undefined;
  const mine = await getMyInstitution(viewer.id);
  if (mine) {
    if (mine.institution.onboarding_status !== "approved") return { ok: false, message: "You can pay once your institution is approved." };
    audience = "institution";
    institutionId = mine.institution.id;
  } else {
    const { data: ip } = await supabase.from("investor_profiles").select("verification_status").eq("user_id", viewer.id).maybeSingle();
    if (ip?.verification_status !== "verified") return { ok: false, message: "You can pay once your organisation is verified." };
    audience = "investor";
  }

  const { data: fee } = await supabase.from("participation_fees").select("*").eq("audience", audience).maybeSingle();
  if (!fee?.payments_enabled || gatewayClosed()) return { ok: false, message: CLOSED };
  if (fee.terms_version !== termsVersion) return { ok: false, message: "The terms have changed. Please reload and review them again." };

  const purpose = audience === "institution" ? "institution_hosting" : "investor_participation";
  const admin = createAdminClient();
  const { data: orders, error: readError } = await admin.from("orders").select("razorpay_order_id, amount_paise, status").eq("user_id", viewer.id).eq("purpose", purpose);
  if (readError) return { ok: false, message: "We couldn't start the payment. Please try again." };
  await admin.from("consents").insert({ user_id: viewer.id, consent_type: "terms", granted: true, version: `${purpose}:${termsVersion}` });

  let orderId = orders?.find((o) => ["created", "attempted"].includes(o.status) && o.amount_paise === fee.amount_paise)?.razorpay_order_id;
  if (!orderId) {
    const receipt = `${audience.slice(0, 4)}_${viewer.id.slice(0, 8)}_${Date.now().toString(36)}`;
    orderId = await createGatewayOrder(fee.amount_paise, fee.currency, receipt, { purpose });
    const { error } = await admin.from("orders").insert({
      user_id: viewer.id, purpose, amount_paise: fee.amount_paise, currency: fee.currency, razorpay_order_id: orderId, receipt, status: "attempted",
      snapshot: { name: fee.name, tax_rate_bps: fee.tax_rate_bps, tax_inclusive: fee.tax_inclusive, terms_version: fee.terms_version, ...(institutionId ? { institution_id: institutionId } : {}) },
    });
    if (error) return { ok: false, message: "We couldn't start the payment. Please try again." };
  }
  return { ok: true, mode: paymentMode() as "razorpay" | "simulator", keyId: process.env.RAZORPAY_KEY_ID, orderId, amount: fee.amount_paise, currency: fee.currency, name: viewer.fullName, email: viewer.email };
}
