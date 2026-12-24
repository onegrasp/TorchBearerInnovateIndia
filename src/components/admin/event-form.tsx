"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { Notice } from "@/components/ui/card";
import { EVENT_TYPES } from "@/lib/content";
import type { AdminResult } from "@/server/actions/admin";

type Ev = Record<string, unknown> & { eligible_audiences?: string[]; agenda?: { time?: string; title: string }[] };

function local(iso: unknown) {
  if (!iso) return "";
  const d = new Date(String(iso));
  const ist = new Date(d.getTime() + 5.5 * 3600 * 1000);
  return ist.toISOString().slice(0, 16);
}

export function EventForm({ action, ev = {} }: { action: (p: AdminResult, fd: FormData) => Promise<AdminResult>; ev?: Ev }) {
  const [state, act, pending] = useActionState(action, null);
  const s = (k: string) => (ev[k] as string | null | undefined) ?? "";
  return (
    <form action={act} className="grid gap-4 md:grid-cols-2">
      {state?.message && <div className="md:col-span-2"><Notice tone={state.ok ? "success" : "danger"}>{state.message}</Notice></div>}
      <Field id="name" label="Event name" required className="md:col-span-2"><Input id="name" name="name" defaultValue={s("name")} /></Field>
      <Field id="slug" label="Web address" required hint="e.g. hyderabad-meetup-jan-2027"><Input id="slug" name="slug" defaultValue={s("slug")} /></Field>
      <Field id="event_type" label="Event type" required><Select id="event_type" name="event_type" defaultValue={s("event_type") || "monthly_meetup"}>{EVENT_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}</Select></Field>
      <Field id="summary" label="Short summary" className="md:col-span-2"><Input id="summary" name="summary" defaultValue={s("summary")} /></Field>
      <Field id="description" label="Description" className="md:col-span-2"><Textarea id="description" name="description" rows={4} defaultValue={s("description")} /></Field>
      <Field id="theme" label="Theme"><Input id="theme" name="theme" defaultValue={s("theme")} /></Field>
      <Field id="status" label="Status" required><Select id="status" name="status" defaultValue={s("status") || "draft"}>{["draft", "published", "registration_open", "full", "completed", "cancelled"].map((x) => <option key={x} value={x}>{x.replace("_", " ")}</option>)}</Select></Field>
      <Field id="starts_at" label="Starts (IST)" hint="Leave empty until confirmed"><Input id="starts_at" name="starts_at" type="datetime-local" defaultValue={local(ev.starts_at)} /></Field>
      <Field id="ends_at" label="Ends (IST)"><Input id="ends_at" name="ends_at" type="datetime-local" defaultValue={local(ev.ends_at)} /></Field>
      <Field id="venue_name" label="Venue"><Input id="venue_name" name="venue_name" defaultValue={s("venue_name")} /></Field>
      <Field id="venue_address" label="Venue address"><Input id="venue_address" name="venue_address" defaultValue={s("venue_address")} /></Field>
      <Field id="registration_opens_at" label="Registration opens (IST)"><Input id="registration_opens_at" name="registration_opens_at" type="datetime-local" defaultValue={local(ev.registration_opens_at)} /></Field>
      <Field id="registration_closes_at" label="Registration closes (IST)"><Input id="registration_closes_at" name="registration_closes_at" type="datetime-local" defaultValue={local(ev.registration_closes_at)} /></Field>
      <Field id="capacity" label="Capacity"><Input id="capacity" name="capacity" type="number" min={1} defaultValue={(ev.capacity as number | null) ?? ""} /></Field>
      <Field id="fee_rupees" label="Fee in rupees" hint="0 for free"><Input id="fee_rupees" name="fee_rupees" type="number" min={0} defaultValue={ev.fee_paise ? Number(ev.fee_paise) / 100 : 0} /></Field>
      <fieldset className="md:col-span-2"><legend className="text-sm font-semibold">Who can register</legend>
        <div className="mt-2 flex flex-wrap gap-4 text-sm">{["individual", "institution", "investor"].map((a) => <label key={a} className="flex items-center gap-2 capitalize"><input type="checkbox" name="eligible_audiences" value={a} defaultChecked={!ev.eligible_audiences || ev.eligible_audiences.includes(a)} className="size-4 accent-[#08132a]" />{a}s</label>)}</div>
      </fieldset>
      <Field id="agenda" label="Agenda" hint="One item per line: 10:00 | Opening" className="md:col-span-2"><Textarea id="agenda" name="agenda" rows={4} defaultValue={(ev.agenda ?? []).map((a) => (a.time ? `${a.time} | ${a.title}` : a.title)).join("\n")} /></Field>
      <Field id="contact_email" label="Contact email"><Input id="contact_email" name="contact_email" defaultValue={s("contact_email")} /></Field>
      <div className="md:col-span-2"><Button type="submit" disabled={pending}>Save event</Button></div>
    </form>
  );
}
