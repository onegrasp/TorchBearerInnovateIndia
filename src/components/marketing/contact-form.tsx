"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { Card, CardBody, Notice } from "@/components/ui/card";
import { submitContact } from "@/server/actions/support";

export function ContactForm({ defaultTopic }: { defaultTopic?: string }) {
  const [state, action, pending] = useActionState(submitContact, null);
  if (state?.ok) return <Notice tone="success" title="Thanks, we've got your message">We'll reply by email within two working days.</Notice>;
  return (
    <Card><CardBody>
      <form action={action} className="grid gap-4 sm:grid-cols-2" noValidate>
        {state?.message && <div className="sm:col-span-2"><Notice tone="danger">{state.message}</Notice></div>}
        <Field id="name" label="Your name" required error={state?.fieldErrors?.name}><Input id="name" name="name" autoComplete="name" aria-invalid={!!state?.fieldErrors?.name} /></Field>
        <Field id="email" label="Email" required error={state?.fieldErrors?.email}><Input id="email" name="email" type="email" autoComplete="email" aria-invalid={!!state?.fieldErrors?.email} /></Field>
        <Field id="topic" label="Topic" required className="sm:col-span-2">
          <Select id="topic" name="topic" defaultValue={defaultTopic ?? "general"}>
            <option value="general">General</option><option value="investors">Investor enquiry</option><option value="institutions">Institution enquiry</option>
            <option value="ygic">YGIC and events</option><option value="programme">Torchbearer Programme</option><option value="payments">Payments and refunds</option>
          </Select>
        </Field>
        <Field id="subject" label="Subject" required error={state?.fieldErrors?.subject} className="sm:col-span-2"><Input id="subject" name="subject" aria-invalid={!!state?.fieldErrors?.subject} /></Field>
        <Field id="body" label="Message" required error={state?.fieldErrors?.body} className="sm:col-span-2"><Textarea id="body" name="body" rows={5} aria-invalid={!!state?.fieldErrors?.body} /></Field>
        <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
        <div className="sm:col-span-2"><Button type="submit" disabled={pending}>{pending ? "Sending…" : "Send message"}</Button></div>
      </form>
    </CardBody></Card>
  );
}
