"use client";

import { RegisterButton } from "@/components/registration/registration-modal";

/** Persistent, accessible register action on small screens (plan 4.1). */
export function MobileRegisterBar() {
  return (
    <>
      <div className="h-[72px] lg:hidden" aria-hidden />
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-white/95 px-3 py-2.5 backdrop-blur lg:hidden">
        <p className="sr-only">Register</p>
        <div className="grid grid-cols-3 gap-2">
          <RegisterButton audience="institution" variant="primary" className="h-11 px-2 text-xs">Institution</RegisterButton>
          <RegisterButton audience="investor" variant="outline" className="h-11 px-2 text-xs">Investor</RegisterButton>
          <RegisterButton audience="individual" variant="outline" className="h-11 px-2 text-xs">Individual</RegisterButton>
        </div>
      </div>
    </>
  );
}
