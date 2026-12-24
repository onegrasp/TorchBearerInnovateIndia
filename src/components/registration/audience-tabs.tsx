"use client";

import type { Audience } from "@/lib/validation/registration";
import { cn } from "@/lib/utils";

const TABS: [Audience, string][] = [["individual", "Individual"], ["institution", "Institution"], ["investor", "Investor"]];

/** Switches one registration form between the three account types. */
export function AudienceTabs({ value, onChange }: { value: Audience; onChange: (a: Audience) => void }) {
  return (
    <div role="group" aria-label="Account type" className="grid grid-cols-3 gap-1 rounded-md bg-surface-muted p-1">
      {TABS.map(([v, label]) => (
        <button key={v} type="button" aria-pressed={value === v} onClick={() => onChange(v)}
          className={cn("rounded-md px-3 py-2.5 text-sm font-semibold", value === v ? "bg-primary text-white" : "text-muted-foreground hover:bg-white")}>
          {label}
        </button>
      ))}
    </div>
  );
}
