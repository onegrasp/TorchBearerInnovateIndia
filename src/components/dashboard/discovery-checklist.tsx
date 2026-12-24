"use client";

import Link from "next/link";
import { useOptimistic, useTransition } from "react";
import { Check } from "lucide-react";
import { toggleDiscoveryStep } from "@/server/actions/projects";
import { cn } from "@/lib/utils";

export function DiscoveryChecklist({ steps, done }: { steps: { key: string; t: string; d: string; href?: string }[]; done: string[] }) {
  const [, start] = useTransition();
  const [state, setState] = useOptimistic(done, (cur: string[], u: { key: string; on: boolean }) => (u.on ? [...cur, u.key] : cur.filter((k) => k !== u.key)));
  return (
    <ol className="space-y-3">
      {steps.map((s, i) => {
        const on = state.includes(s.key);
        return (
          <li key={s.key} className={cn("flex gap-4 rounded-card border bg-white p-5", on ? "border-[#bfdccb]" : "border-border")}>
            <button type="button" aria-pressed={on} aria-label={on ? `Mark “${s.t}” as not done` : `Mark “${s.t}” as done`}
              onClick={() => start(async () => { setState({ key: s.key, on: !on }); await toggleDiscoveryStep(s.key, !on); })}
              className={cn("grid size-8 shrink-0 place-items-center rounded-full border-2 text-sm font-semibold", on ? "border-success bg-success text-white" : "border-border-strong text-muted-foreground hover:border-primary")}>
              {on ? <Check className="size-4" aria-hidden /> : i + 1}
            </button>
            <div className="min-w-0 flex-1">
              <p className={cn("font-semibold", on ? "text-success" : "text-primary")}>{s.t}</p>
              <p className="text-sm text-muted-foreground">{s.d}</p>
              {s.href && <Link href={s.href} className="mt-2 inline-block text-sm font-semibold text-primary underline">Go</Link>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
