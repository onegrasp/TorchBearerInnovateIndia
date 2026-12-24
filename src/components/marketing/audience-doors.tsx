"use client";

import Image from "next/image";
import { ArrowRight, Check } from "lucide-react";
import { useRegistration } from "@/components/registration/registration-modal";
import { YGIC_PHOTOS } from "@/lib/media";

const byFile = (f: string) => YGIC_PHOTOS.find((p) => p.src.includes(f))!;
const DOORS = [
  { a: "individual" as const, k: "Individuals", photo: byFile("ygic-073"), who: "School, ITI, diploma and college students, graduates, founders, researchers, faculty and professionals.",
    gets: ["Submit an idea, or get help finding one", "Take part in YGIC and monthly events", "Track progress and download certificates"], cta: "Register as an individual" },
  { a: "institution" as const, k: "Institutions", photo: byFile("ygic-736"), who: "Government and private schools, colleges and universities, starting with Andhra Pradesh and Telangana.",
    gets: ["A student invite link and QR code", "YGIC nominations and event schedules", "Department-wise participation reports"], cta: "Register your institution" },
  { a: "investor" as const, k: "Investors and companies", photo: byFile("ygic-028"), who: "Indian companies, MNCs, angel investors, VC and PE firms, international investors and industry partners.",
    gets: ["Verified access to screened projects", "Introductions when teams agree", "A pipeline to track every conversation"], cta: "Register as an investor" },
];

export function AudienceDoors() {
  const { open } = useRegistration();
  return (
    <div className="mt-6 grid gap-6 lg:grid-cols-3">
      {DOORS.map((d) => (
        <button key={d.a} type="button" onClick={() => open(d.a)} className="group flex flex-col border border-border bg-white text-left transition-shadow hover:shadow-[0_18px_40px_-24px_rgba(10,31,68,.45)]">
          <span className="relative block aspect-[16/10] overflow-hidden bg-surface-muted">
            <Image src={d.photo.src} alt={d.photo.alt} fill sizes="(min-width:1024px) 33vw, 100vw" className="object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
          </span>
          <span className="flex flex-1 flex-col border-t-[3px] border-accent p-6 md:p-7">
            <span className="serif text-2xl font-semibold text-primary">{d.k}</span>
            <span className="mt-2 text-sm leading-relaxed text-muted-foreground">{d.who}</span>
            <span className="mt-5 space-y-2 text-sm">
              {d.gets.map((g) => <span key={g} className="flex gap-2 text-foreground"><Check className="mt-0.5 size-4 shrink-0 text-accent-strong" aria-hidden />{g}</span>)}
            </span>
            <span className="mt-auto inline-flex items-center gap-2 pt-7 font-semibold text-primary">{d.cta} <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden /></span>
          </span>
        </button>
      ))}
    </div>
  );
}
