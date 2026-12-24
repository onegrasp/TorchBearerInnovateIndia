import { FeeCard } from "@/components/dashboard/fee-card";
import { getActivePackage } from "@/lib/data/public";
import { createClient } from "@/lib/supabase/server";
import { startTrainingPayment } from "@/server/actions/fees";

export async function TrainingFee({ userId }: { userId: string }) {
  const supabase = await createClient();
  const [pkg, { data: enrolment }, { data: me }] = await Promise.all([
    getActivePackage(),
    supabase.from("programme_enrolments").select("status, price_paise, package_snapshot").eq("user_id", userId).order("created_at", { ascending: false }).limit(1).maybeSingle(),
    supabase.from("individual_profiles").select("is_minor, guardian_consent_status").eq("user_id", userId).maybeSingle(),
  ]);
  if (!pkg) return null;
  const active = !!enrolment && ["active", "in_progress", "completed"].includes(enrolment.status);
  const pending = enrolment?.status === "awaiting_payment" ? enrolment : null;
  const terms = (pending?.package_snapshot as { terms_version?: string } | undefined)?.terms_version ?? pkg.terms_version;
  return (
    <FeeCard
      title={active ? "Training fee paid" : "Training fee, if you don't have an idea yet"}
      amountPaise={active && enrolment.price_paise ? enrolment.price_paise : pending?.price_paise ?? pkg.fee_paise}
      taxBps={(pending?.package_snapshot as { tax_rate_bps?: number } | undefined)?.tax_rate_bps ?? pkg.tax_rate_bps}
      points={["Pay this only if you want the Torchbearer training to find and develop an idea.", "If you already have an idea, there is no programme fee to submit it to YGIC.", "Selection, publication, conference acceptance and funding are not guaranteed."]}
      paid={active ? "Your training is active. See your milestones under Torchbearer Programme." : null}
      waiting={me?.is_minor && me.guardian_consent_status !== "granted" ? "A parent or guardian needs to give consent before you can pay."
        : !pkg.payments_enabled ? "Online payment opens soon. Nothing is due until then." : null}
      start={startTrainingPayment.bind(null, terms)}
      description="Torchbearer Programme training"
    />
  );
}
