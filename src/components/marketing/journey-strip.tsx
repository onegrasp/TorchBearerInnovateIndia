import Link from "next/link";
import { cn } from "@/lib/utils";

const STEPS = [
  { k: "Institutions", d: "Register and bring students", href: "/institutions" },
  { k: "YGIC", d: "Students share their ideas", href: "/ygic" },
  { k: "Torchbearer Awards", d: "The best are honoured", href: "/awards" },
  { k: "Mentoring", d: "Build what you presented", href: "/torchbearer-programme" },
];

/** The single Torchbearer journey, shown on every programme page so YGIC and the awards read as one process. */
export function JourneyStrip({ current }: { current?: string }) {
  return (
    <nav aria-label="The Torchbearer journey" className="border-b border-border bg-white">
      <ol className="container-page grid grid-cols-2 md:grid-cols-4">
        {STEPS.map((s, i) => {
          const on = s.k === current;
          return (
            <li key={s.k} className={cn("border-border py-4 pr-3 md:border-l md:pl-5 md:first:border-l-0 md:first:pl-0", on && "md:border-b-[3px] md:border-b-accent")}>
              <Link href={s.href} aria-current={on ? "step" : undefined} className="group flex items-start gap-3">
                <span className={cn("grid size-7 shrink-0 place-items-center rounded-md text-xs font-semibold num", on ? "bg-accent text-primary" : "bg-primary/[0.07] text-primary")}>{i + 1}</span>
                <span><span className={cn("block text-sm font-semibold group-hover:underline", on ? "text-primary" : "text-foreground")}>{s.k}</span><span className="block text-xs text-muted-foreground">{s.d}</span></span>
              </Link>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
