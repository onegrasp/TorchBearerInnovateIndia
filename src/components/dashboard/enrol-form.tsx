"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Field, Textarea } from "@/components/ui/field";
import { Notice } from "@/components/ui/card";
import { enrolStudents } from "@/server/actions/enrolment";

export function EnrolForm() {
  const [state, action, pending] = useActionState(enrolStudents, null);
  return (
    <form action={action} className="space-y-4">
      {state && <Notice tone={state.ok ? "success" : "danger"}>{state.message}</Notice>}
      {!!state?.problems.length && <ul className="list-disc space-y-1 pl-5 text-sm text-danger">{state.problems.map((p) => <li key={p}>{p}</li>)}</ul>}
      <Field id="students" label="Students, one per line" required hint="Full name, email, date of birth (YYYY-MM-DD).">
        <Textarea id="students" name="students" rows={8} required className="font-mono text-sm" placeholder={"Priya Sharma, priya@example.com, 2004-03-18\nRavi Kumar, ravi@example.com, 2012-07-02"} />
      </Field>
      <label className="flex items-start gap-3 text-sm"><input type="checkbox" name="permission" required className="mt-0.5 size-4 accent-[#08132a]" />Our institution has permission to share these students&apos; details for this programme.</label>
      <Button type="submit" disabled={pending}>{pending ? "Enrolling…" : "Enrol students"}</Button>
    </form>
  );
}
