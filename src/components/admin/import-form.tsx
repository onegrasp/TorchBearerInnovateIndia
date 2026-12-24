"use client";

import { useActionState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardBody, Notice } from "@/components/ui/card";
import { importInstitutions } from "@/server/actions/admin";

export function ImportForm() {
  const [state, action, pending] = useActionState(importInstitutions, null);
  const formRef = useRef<HTMLFormElement>(null);
  const rows = state?.rows ?? [];
  const good = rows.filter((r) => !r.issue && !r.duplicateOf).length;
  return (
    <Card><CardBody className="space-y-4">
      <form ref={formRef} action={action} className="flex flex-wrap items-center gap-3">
        <label className="text-sm font-semibold" htmlFor="file">CSV file</label>
        <input id="file" name="file" type="file" accept=".csv,text/csv" required className="text-sm" />
        <Button type="submit" name="intent" value="preview" variant="outline" size="sm" disabled={pending}>Preview</Button>
        {rows.length > 0 && !state?.batchId && <Button type="submit" name="intent" value="commit" size="sm" disabled={pending || good === 0}>Import {good} valid rows</Button>}
      </form>
      {state?.message && <Notice tone={state.ok ? "success" : "danger"}>{state.message}</Notice>}
      {rows.length > 0 && (
        <div className="max-h-96 overflow-auto rounded-md border border-border">
          <table className="w-full text-xs"><caption className="sr-only">Import preview</caption>
            <thead className="sticky top-0 bg-background text-left"><tr><th className="px-3 py-2">Line</th><th className="px-3 py-2">Name</th><th className="px-3 py-2">State</th><th className="px-3 py-2">Type</th><th className="px-3 py-2">District</th><th className="px-3 py-2">Result</th></tr></thead>
            <tbody className="divide-y divide-border">{rows.map((r) => (
              <tr key={r.line} className={r.issue ? "bg-danger-soft" : r.duplicateOf ? "bg-warning-soft" : ""}><td className="px-3 py-1.5">{r.line}</td><td className="px-3 py-1.5">{r.name}</td><td className="px-3 py-1.5">{r.state}</td><td className="px-3 py-1.5">{r.type}</td><td className="px-3 py-1.5">{r.district}</td><td className="px-3 py-1.5 font-semibold">{r.issue ?? (r.duplicateOf ? `Duplicate of ${r.duplicateOf}` : "OK")}</td></tr>
            ))}</tbody></table>
        </div>
      )}
    </CardBody></Card>
  );
}
