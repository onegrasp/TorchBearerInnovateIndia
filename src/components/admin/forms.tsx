"use client";

import { useActionState, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/card";
import { Select, Textarea } from "@/components/ui/field";
import type { AdminResult } from "@/server/actions/admin";

/** Wraps a server action form and shows its result. */
export function ActionForm({ action, children, submit = "Save", className, variant }: {
  action: (prev: AdminResult, fd: FormData) => Promise<AdminResult>; children: React.ReactNode; submit?: string; className?: string; variant?: "primary" | "outline" | "programme";
}) {
  const [state, act, pending] = useActionState(action, null);
  return (
    <form action={act} className={className ?? "space-y-3"}>
      {state?.message && <Notice tone={state.ok ? "success" : "danger"}>{state.message}</Notice>}
      {children}
      <Button type="submit" size="sm" variant={variant} disabled={pending}>{pending ? "Saving…" : submit}</Button>
    </form>
  );
}

/** Status changer with a required/optional note, calling (id, status, note). */
export function StatusChanger({ id, options, call, noteLabel = "Note to the applicant (optional)" }: {
  id: string; options: { value: string; label: string; tone?: "primary" | "outline" | "danger" }[]; call: (id: string, status: string, note: string) => Promise<{ ok: boolean; message?: string }>; noteLabel?: string;
}) {
  const [note, setNote] = useState("");
  const [pending, start] = useTransition();
  const [res, setRes] = useState<{ ok: boolean; message?: string } | null>(null);
  return (
    <div className="space-y-2">
      {res && <Notice tone={res.ok ? "success" : "danger"}>{res.message}</Notice>}
      <Textarea rows={2} aria-label={noteLabel} placeholder={noteLabel} value={note} onChange={(e) => setNote(e.target.value)} />
      <div className="flex flex-wrap gap-2">
        {options.map((o) => <Button key={o.value} size="sm" variant={o.tone ?? "outline"} disabled={pending} onClick={() => start(async () => setRes(await call(id, o.value, note)))}>{o.label}</Button>)}
      </div>
    </div>
  );
}

export function InlineSelectAction({ id, value, options, call, label }: { id: string; value: string; options: { value: string; label: string }[]; call: (id: string, v: string) => Promise<unknown>; label: string }) {
  const [pending, start] = useTransition();
  return (
    <Select aria-label={label} defaultValue={value} disabled={pending} className="h-9 py-1 text-sm" onChange={(e) => start(async () => { await call(id, e.target.value); })}>
      {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
    </Select>
  );
}

export function ConfirmButton({ label, confirm, onConfirm, variant = "outline" }: { label: string; confirm: string; onConfirm: () => Promise<unknown>; variant?: "outline" | "danger" | "primary" }) {
  const [ask, setAsk] = useState(false);
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<string | null>(null);
  if (msg) return <p className="text-sm font-semibold text-success" role="status">{msg}</p>;
  return ask ? (
    <span className="inline-flex flex-wrap items-center gap-2 text-sm">{confirm}
      <Button size="sm" variant={variant} disabled={pending} onClick={() => start(async () => { const r = (await onConfirm()) as { message?: string } | undefined; setMsg(r?.message ?? "Done."); })}>Yes</Button>
      <Button size="sm" variant="ghost" onClick={() => setAsk(false)}>No</Button>
    </span>
  ) : <Button size="sm" variant={variant} onClick={() => setAsk(true)}>{label}</Button>;
}
