"use client";

import { useState } from "react";
import Link from "next/link";
import { PayButton } from "@/components/dashboard/pay-button";
import { Field, Select } from "@/components/ui/field";
import { startRegistrationPayment } from "@/server/actions/fees";
import { formatDate, formatINR } from "@/lib/utils";

/** Choose a month and pay the registration fee. */
export function RegistrationPay({ months, preferred, amountPaise, terms, open }: {
  months: { id: string; name: string; starts_at: string; venue_name: string | null }[];
  preferred?: string | null; amountPaise: number; terms: string; open: boolean;
}) {
  const [eventId, setEventId] = useState(months.find((m) => m.id === preferred)?.id ?? months[0]?.id ?? "");
  if (!months.length) return <p className="rounded-md border border-border p-4 text-sm">The next dates are not published yet. You can pay as soon as they are.</p>;
  return (
    <div className="space-y-4">
      <Field id="pay_event" label="Month you will attend" required hint="Fourth Saturday of the month, in Hyderabad.">
        <Select id="pay_event" value={eventId} onChange={(e) => setEventId(e.target.value)}>
          {months.map((m) => <option key={m.id} value={m.id}>{formatDate(m.starts_at, { weekday: "short", day: "numeric", month: "long", year: "numeric" })}</option>)}
        </Select>
      </Field>
      {open ? <PayButton key={eventId} start={() => startRegistrationPayment(eventId, terms)} description="Registration fee" amountLabel={formatINR(amountPaise)} />
        : <p className="rounded-md border border-border bg-surface-warm p-4 text-sm">Online payment opens soon. Your account is saved and nothing is due until then.</p>}
      <p className="text-xs text-muted-foreground"><Link href="/terms" className="underline">Terms</Link> · <Link href="/privacy" className="underline">Privacy</Link> · <Link href="/refund-policy" className="underline">Refunds</Link></p>
    </div>
  );
}
