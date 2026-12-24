"use client";

import { ArrowRight, Building2, Landmark, UserRound } from "lucide-react";
import { useRegistration } from "@/components/registration/registration-modal";

const BUTTONS = [
  { a: "institution" as const, icon: Building2, k: "Register your institution", d: "Schools, colleges, universities" },
  { a: "investor" as const, icon: Landmark, k: "Register as an investor", d: "Companies, angels, VCs, partners" },
  { a: "individual" as const, icon: UserRound, k: "Register as an individual", d: "Students, founders, researchers" },
];

/** The three registration doors, shown in the first screen of the homepage. */
export function HeroAudienceButtons() {
  const { open } = useRegistration();
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      {BUTTONS.map((b, i) => (
        <button key={b.a} type="button" onClick={() => open(b.a)}
          className={`group flex items-center gap-3.5 rounded-md px-4 py-3.5 text-left transition-colors ${i === 0 ? "bg-accent text-primary hover:bg-[#d8ac4d]" : "bg-white text-primary hover:bg-[#eef1f6]"}`}>
          <span className={`grid size-11 shrink-0 place-items-center rounded-md ${i === 0 ? "bg-primary text-accent" : "bg-primary/[0.07] text-primary"}`}><b.icon className="size-5" aria-hidden /></span>
          <span className="min-w-0 flex-1">
            <span className="block text-[0.95rem] font-semibold">{b.k}</span>
            <span className="block text-xs text-primary/65">{b.d}</span>
          </span>
          <ArrowRight className="size-4 shrink-0 transition-transform group-hover:translate-x-0.5" aria-hidden />
        </button>
      ))}
    </div>
  );
}
