"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { Notice } from "@/components/ui/card";
import { requestPasswordReset, updatePassword } from "@/server/actions/auth";

export function ForgotForm() {
  const [state, action, pending] = useActionState(requestPasswordReset, null);
  if (state?.ok) return <Notice tone="success">{state.message}</Notice>;
  return (
    <form action={action} className="space-y-4" noValidate>
      {state?.message && <Notice tone="danger">{state.message}</Notice>}
      <Field id="email" label="Email" required error={state?.fieldErrors?.email}><Input id="email" name="email" type="email" autoComplete="email" /></Field>
      <Button type="submit" disabled={pending}>Send reset link</Button>
    </form>
  );
}

export function ResetForm() {
  const [state, action, pending] = useActionState(updatePassword, null);
  return (
    <form action={action} className="space-y-4" noValidate>
      {state?.message && <Notice tone="danger">{state.message}</Notice>}
      <Field id="password" label="New password" required hint="At least 8 characters." error={state?.fieldErrors?.password}><Input id="password" name="password" type="password" autoComplete="new-password" /></Field>
      <Button type="submit" disabled={pending}>Save password</Button>
    </form>
  );
}
