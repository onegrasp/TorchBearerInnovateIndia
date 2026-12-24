import Link from "next/link";
import { CheckCircle2, IndianRupee } from "lucide-react";
import { PayButton } from "@/components/dashboard/pay-button";
import { formatINR } from "@/lib/utils";
import type { CheckoutInit } from "@/server/actions/programme";

/** The amount to pay, shown at the top of a dashboard. */
export function FeeCard({ title, amountPaise, taxBps, history, points, paid, waiting, start, description }: {
  title: string;
  amountPaise: number;
  /** Tax included in the amount, in basis points. */
  taxBps?: number;
  /** Earlier payments, when the fee can be paid again. */
  history?: string | null;
  points: string[];
  /** Set once the server has confirmed payment. */
  paid?: string | null;
  /** Why payment is not possible yet; hides the button. */
  waiting?: string | null;
  start: () => Promise<CheckoutInit>;
  description: string;
}) {
  return (
    <section aria-labelledby="fee-title" className="mb-8 overflow-hidden rounded-md border-2 border-programme bg-white">
      <div className="flex flex-wrap items-center justify-between gap-4 bg-programme px-5 py-4 text-white md:px-6">
        <h2 id="fee-title" className="flex items-center gap-2.5 text-lg font-semibold md:text-xl">
          {paid ? <CheckCircle2 className="size-6" aria-hidden /> : <IndianRupee className="size-6" aria-hidden />}{title}
        </h2>
        <p className="text-right"><span className="block text-3xl font-semibold tabular-nums">{formatINR(amountPaise)}</span>{!!taxBps && <span className="block text-xs text-white/85">Includes {taxBps / 100}% GST</span>}</p>
      </div>
      <div className="grid gap-5 p-5 md:grid-cols-2 md:p-6">
        <ul className="list-disc space-y-1.5 pl-5 text-sm text-muted-foreground">{points.map((p) => <li key={p}>{p}</li>)}</ul>
        <div>
          {history && <p className="mb-4 rounded-md bg-success-soft p-3 text-sm font-medium text-foreground">{history}</p>}
          {paid ? <p className="font-semibold text-success">{paid}</p>
            : waiting ? <p className="rounded-md border border-border bg-surface-warm p-4 text-sm text-foreground">{waiting}</p>
            : <PayButton start={start} description={description} amountLabel={formatINR(amountPaise)} />}
          <p className="mt-3 text-xs text-muted-foreground"><Link href="/terms" className="underline">Terms</Link> · <Link href="/privacy" className="underline">Privacy</Link> · <Link href="/refund-policy" className="underline">Refunds</Link></p>
        </div>
      </div>
    </section>
  );
}
