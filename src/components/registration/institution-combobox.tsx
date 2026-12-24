"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Building2, Check, Plus, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { inputClass } from "@/components/ui/field";

export type InstitutionOption = { id: string; name: string; district: string | null; city: string | null; institution_type: string; state: string };
export const OTHER = "__other__";

/** Accessible combobox over the institution directory. "Other – Enter Institution Name" is always first. */
export function InstitutionCombobox({ state, type, value, selectedName, onSelect, error, label = "Find your institution", allowOther = true, required = true }: {
  state?: string; type?: string; value: string; selectedName?: string; error?: string; label?: string; allowOther?: boolean; required?: boolean;
  onSelect: (id: string, option?: InstitutionOption) => void;
}) {
  const id = useId();
  const [q, setQ] = useState(selectedName ?? "");
  const [open, setOpen] = useState(false);
  const [results, setResults] = useState<InstitutionOption[]>([]);
  const [active, setActive] = useState(0);
  const [loading, setLoading] = useState(false);
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      setLoading(true);
      try {
        const sp = new URLSearchParams({ q, state: state ?? "", type: type ?? "" });
        const res = await fetch(`/api/institutions?${sp}`, { signal: ctrl.signal });
        const json = await res.json();
        setResults(json.results ?? []);
      } catch { /* aborted */ } finally { setLoading(false); }
    }, 180);
    return () => { clearTimeout(t); ctrl.abort(); };
  }, [q, state, type]);

  const options: (InstitutionOption | typeof OTHER)[] = allowOther ? [OTHER, ...results] : results;

  function choose(o: InstitutionOption | typeof OTHER) {
    if (o === OTHER) { onSelect(OTHER); setQ(""); }
    else { onSelect(o.id, o); setQ(o.name); }
    setOpen(false);
  }

  return (
    <div className="space-y-1.5">
      <label htmlFor={`${id}-input`} className="block text-sm font-semibold text-foreground">{label} {required ? <span className="text-danger" aria-hidden>*</span> : <span className="font-normal text-subtle-foreground">(optional)</span>}</label>
      <div className="relative">
        <Search aria-hidden className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-subtle-foreground" />
        <input
          id={`${id}-input`} role="combobox" aria-expanded={open} aria-controls={`${id}-list`} aria-autocomplete="list"
          aria-activedescendant={open ? `${id}-opt-${active}` : undefined} aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : `${id}-hint`}
          className={cn(inputClass, "pl-9")} placeholder="Type the name, e.g. Government Polytechnic"
          value={value === OTHER ? "" : q} autoComplete="off"
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 150)}
          onChange={(e) => { setQ(e.target.value); setOpen(true); setActive(0); if (value && value !== OTHER) onSelect(""); }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") { e.preventDefault(); setOpen(true); setActive((a) => Math.min(a + 1, options.length - 1)); }
            else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
            else if (e.key === "Enter" && open && options[active]) { e.preventDefault(); choose(options[active]); }
            else if (e.key === "Escape") setOpen(false);
          }}
        />
        {open && (
          <ul ref={listRef} id={`${id}-list`} role="listbox" className="absolute z-20 mt-1.5 max-h-72 w-full overflow-auto rounded-md border border-border bg-white p-1 shadow-xl shadow-primary/10">
            {options.map((o, i) => o === OTHER ? (
              <li key="other" id={`${id}-opt-${i}`} role="option" aria-selected={value === OTHER}
                onMouseDown={(e) => { e.preventDefault(); choose(OTHER); }} onMouseEnter={() => setActive(i)}
                className={cn("flex cursor-pointer items-center gap-2.5 rounded-md px-3 py-2.5 text-sm font-semibold text-programme", active === i && "bg-programme-soft")}>
                <Plus className="size-4" aria-hidden /> Other – Enter Institution Name
              </li>
            ) : (
              <li key={o.id} id={`${id}-opt-${i}`} role="option" aria-selected={value === o.id}
                onMouseDown={(e) => { e.preventDefault(); choose(o); }} onMouseEnter={() => setActive(i)}
                className={cn("flex cursor-pointer items-start gap-2.5 rounded-md px-3 py-2.5 text-sm", active === i && "bg-surface-muted")}>
                <Building2 className="mt-0.5 size-4 shrink-0 text-subtle-foreground" aria-hidden />
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold text-foreground">{o.name}</span>
                  <span className="block text-xs text-muted-foreground">{[o.district, o.state].filter(Boolean).join(", ")}</span>
                </span>
                {value === o.id && <Check className="size-4 text-success" aria-hidden />}
              </li>
            ))}
            {!loading && results.length === 0 && (
              <li className="px-3 py-2.5 text-sm text-muted-foreground">No match in the directory yet. Choose “Other” above to add yours.</li>
            )}
          </ul>
        )}
      </div>
      {error ? <p id={`${id}-error`} className="text-xs font-semibold text-danger">{error}</p>
        : <p id={`${id}-hint`} className="text-xs text-muted-foreground">{value === OTHER ? "You chose Other. Fill in your institution's details below." : "Not listed? Choose “Other – Enter Institution Name” at the top."}</p>}
    </div>
  );
}
