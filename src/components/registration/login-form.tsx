"use client";

import { useActionState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { Notice } from "@/components/ui/card";
import { login } from "@/server/actions/auth";

export function LoginForm({ next }: { next?: string }) {
  const [state, action, pending] = useActionState(login, null);
  return (
    <form action={action} className="space-y-4" noValidate>
      {state?.message && <Notice tone="danger">{state.message}</Notice>}
      <input type="hidden" name="next" value={next ?? ""} />
      <Field id="email" label="Email" required error={state?.fieldErrors?.email}>
        <Input id="email" name="email" type="email" autoComplete="email" aria-invalid={!!state?.fieldErrors?.email} />
      </Field>
      <Field id="password" label="Password" required error={state?.fieldErrors?.password}>
        <Input id="password" name="password" type="password" autoComplete="current-password" aria-invalid={!!state?.fieldErrors?.password} />
      </Field>
      <div className="flex items-center justify-between">
        <Link href="/forgot-password" className="text-sm font-semibold text-primary underline">Forgot password?</Link>
        <Button type="submit" disabled={pending}>{pending ? "Logging in…" : "Log in"}</Button>
      </div>
    </form>
  );
}
