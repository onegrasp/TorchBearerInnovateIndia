"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { Notice } from "@/components/ui/card";
import { createSupportTicket } from "@/server/actions/support";

export function SupportForm() {
  const [state, action, pending] = useActionState(createSupportTicket, null);
  return (
    <form action={action} className="space-y-4">
      {state && <Notice tone={state.ok ? "success" : "danger"}>{state.ok ? "Request sent." : state.message}</Notice>}
      <Field id="topic" label="Topic" required><Select id="topic" name="topic"><option value="general">General</option><option value="ygic">YGIC or events</option><option value="programme">Programme</option><option value="payments">Payments or refund</option><option value="account">My account</option></Select></Field>
      <Field id="subject" label="Subject" required><Input id="subject" name="subject" /></Field>
      <Field id="body" label="Details" required><Textarea id="body" name="body" rows={5} /></Field>
      <Button type="submit" disabled={pending}>Send</Button>
    </form>
  );
}
