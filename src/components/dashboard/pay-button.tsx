"use client";

import { useState, useTransition } from "react";
import { CreditCard, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/card";
import { simulatePayment, startEnrolmentPayment, verifyEnrolmentPayment, type CheckoutInit } from "@/server/actions/programme";

declare global { interface Window { Razorpay?: new (o: Record<string, unknown>) => { open: () => void; on: (e: string, cb: (r: unknown) => void) => void } } }

function loadCheckout() {
  return new Promise<boolean>((resolve) => {
    if (window.Razorpay) return resolve(true);
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => resolve(true); s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });
}

export function PayButton({ enrolmentId, termsVersion, amountLabel }: { enrolmentId: string; termsVersion: string; amountLabel: string }) {
  const [agree, setAgree] = useState(false);
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [sim, setSim] = useState<CheckoutInit | null>(null);

  function pay() {
    setMsg(null);
    start(async () => {
      const init = await startEnrolmentPayment(enrolmentId, termsVersion);
      if (!init.ok) return setMsg({ ok: false, text: init.message ?? "Couldn't start payment." });
      if (init.mode === "simulator") return setSim(init);
      if (!(await loadCheckout()) || !window.Razorpay) return setMsg({ ok: false, text: "Couldn't load the payment window. Check your connection." });
      const rzp = new window.Razorpay({
        key: init.keyId, order_id: init.orderId, amount: init.amount, currency: init.currency,
        name: "Torchbearer Innovate India", description: "Torchbearer Programme enrolment",
        prefill: { name: init.name, email: init.email }, theme: { color: "#08132a" },
        handler: (r: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) =>
          start(async () => { const v = await verifyEnrolmentPayment(r); setMsg({ ok: v.ok, text: v.message ?? "" }); }),
        modal: { ondismiss: () => setMsg({ ok: false, text: "Payment window closed. Nothing was charged. You can try again." }) },
      });
      rzp.on("payment.failed", () => setMsg({ ok: false, text: "The payment failed. Nothing was activated. You can try again." }));
      rzp.open();
    });
  }

  if (msg?.ok) return <Notice tone="success">{msg.text}</Notice>;
  return (
    <div className="space-y-4">
      {msg && <Notice tone="danger">{msg.text}</Notice>}
      {sim ? (
        <div className="rounded-md border border-dashed border-warning bg-warning-soft p-4 text-sm">
          <p className="font-semibold text-warning">Test mode: payment simulator</p>
          <p className="mt-1 text-foreground/80">No real payment gateway is connected on this test build. Choose an outcome to test the flow. Order {sim.orderId}.</p>
          <div className="mt-3 flex gap-2">
            <Button size="sm" disabled={pending} onClick={() => start(async () => { const r = await simulatePayment(sim.orderId!, "success"); setSim(null); setMsg({ ok: r.ok, text: r.message ?? "" }); })}>Simulate success</Button>
            <Button size="sm" variant="outline" disabled={pending} onClick={() => start(async () => { const r = await simulatePayment(sim.orderId!, "failure"); setSim(null); setMsg({ ok: r.ok, text: r.message ?? "" }); })}>Simulate failure</Button>
          </div>
        </div>
      ) : (
        <>
          <label className="flex items-start gap-3 text-sm"><input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-0.5 size-4 accent-[#7a2337]" />I have read the programme terms, privacy notice and refund policy, and I understand that publication, conference acceptance and awards are not guaranteed.</label>
          <Button variant="programme" disabled={!agree || pending} onClick={pay}>{pending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <CreditCard className="size-4" aria-hidden />} Pay {amountLabel}</Button>
        </>
      )}
    </div>
  );
}
