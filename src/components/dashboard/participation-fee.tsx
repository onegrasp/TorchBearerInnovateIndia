import { FeeCard } from "@/components/dashboard/fee-card";
import { createClient } from "@/lib/supabase/server";
import { startFeePayment } from "@/server/actions/fees";

const COPY = {
  institution: {
    purpose: "institution_hosting",
    title: "Fee to host YGIC at your institution",
    points: ["Each payment covers one YGIC at your institution. Our team then agrees the date and arrangements with you.", "Your students register as individuals. Those who choose the training pay for it from their own dashboard.", "Recognition and funding for any project are never guaranteed."],
    waiting: "You can pay once your institution is approved.",
    next: "Our team will contact you to plan it.",
  },
  investor: {
    purpose: "investor_participation",
    title: "Investor participation fee",
    points: ["Each payment covers one YGIC programme, where you can choose ideas.", "You see screened projects whose teams opted in, and request introductions.", "Paying does not guarantee a suitable project, an introduction or any return."],
    waiting: "You can pay once your organisation is verified.",
    next: "Browse projects and request introductions.",
  },
} as const;

export async function ParticipationFee({ audience, userId, ready }: { audience: keyof typeof COPY; userId: string; ready: boolean }) {
  const supabase = await createClient();
  const copy = COPY[audience];
  const [{ data: fee }, { data: orders }] = await Promise.all([
    supabase.from("participation_fees").select("*").eq("audience", audience).maybeSingle(),
    supabase.from("orders").select("invoices(invoice_number)").eq("user_id", userId).eq("purpose", copy.purpose).eq("status", "paid"),
  ]);
  if (!fee) return null;
  const count = orders?.length ?? 0;
  const invoices = (orders ?? []).map((o) => (o.invoices as unknown as { invoice_number: string } | null)?.invoice_number).filter(Boolean);
  return (
    <FeeCard
      title={copy.title}
      amountPaise={fee.amount_paise}
      taxBps={fee.tax_rate_bps}
      points={[...copy.points]}
      history={count ? `Paid for ${count} programme${count > 1 ? "s" : ""}. ${copy.next}${invoices.length ? ` Invoice${invoices.length > 1 ? "s" : ""}: ${invoices.join(", ")}.` : ""} Pay again only for another programme.` : null}
      waiting={!ready ? copy.waiting : !fee.payments_enabled ? "Online payment opens soon. Nothing is due until then." : null}
      start={startFeePayment.bind(null, fee.terms_version)}
      description={fee.name}
    />
  );
}
