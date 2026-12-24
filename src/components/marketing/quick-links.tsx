"use client";

import Link from "next/link";
import { BadgeCheck, Building2, CalendarDays, Film, Landmark, Newspaper, Trophy, UserRound } from "lucide-react";
import { useRegistration } from "@/components/registration/registration-modal";

const REG = [
  { a: "institution" as const, icon: Building2, t: "Register your institution", d: "Schools, colleges, universities" },
  { a: "investor" as const, icon: Landmark, t: "Register as an investor", d: "Companies, angels, VCs, partners" },
  { a: "individual" as const, icon: UserRound, t: "Register as an individual", d: "Students, founders, researchers" },
];
const LINKS = [
  { href: "/ygic", icon: Trophy, t: "YGIC" },
  { href: "/ygic/how-it-works", icon: Trophy, t: "Application process" },
  { href: "/events", icon: CalendarDays, t: "Events calendar" },
  { href: "/media#films", icon: Film, t: "Films" },
  { href: "/media#press", icon: Newspaper, t: "Press coverage" },
  { href: "/verify", icon: BadgeCheck, t: "Verify a certificate" },
];

/** Registration buttons plus quick links, overlapping the bottom of the hero slider. */
export function QuickAccess() {
  const { open } = useRegistration();
  return (
    <div className="container-page relative z-10 -mt-14 sm:-mt-16">
      <div className="overflow-hidden rounded-md border border-border bg-white shadow-[0_20px_40px_-24px_rgba(10,31,68,.5)]">
        <div className="grid divide-y divide-border md:grid-cols-3 md:divide-x md:divide-y-0">
          {REG.map((r, i) => (
            <button key={r.a} type="button" onClick={() => open(r.a)}
              className={`group flex items-center gap-3.5 px-5 py-4 text-left transition-colors ${i === 0 ? "bg-accent hover:bg-[#d8ac4d]" : "hover:bg-surface-muted"}`}>
              <span className={`grid size-11 shrink-0 place-items-center rounded-md ${i === 0 ? "bg-primary text-accent" : "bg-primary/[0.07] text-primary"}`}><r.icon className="size-5" aria-hidden /></span>
              <span className="min-w-0"><span className="block font-semibold text-primary">{r.t}</span><span className="block text-xs text-primary/65">{r.d}</span></span>
            </button>
          ))}
        </div>
        <nav aria-label="Quick links" className="grid grid-cols-3 border-t border-border bg-surface-muted sm:grid-cols-6">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="flex flex-col items-center gap-1.5 border-border px-2 py-3 text-center text-xs font-medium text-primary hover:bg-white sm:border-l sm:first:border-l-0 [&:nth-child(n+4)]:border-t sm:[&:nth-child(n+4)]:border-t-0">
              <l.icon className="size-5 text-accent-strong" aria-hidden />{l.t}
            </Link>
          ))}
        </nav>
      </div>
    </div>
  );
}
