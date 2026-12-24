"use client";

import { createContext, useCallback, useContext, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { Building2, Landmark, UserRound, X } from "lucide-react";
import type { Audience } from "@/lib/validation/registration";
import { RegistrationForm } from "./registration-form";
import { AudienceTabs } from "./audience-tabs";
import { AUDIENCE_COPY } from "@/lib/content";
import { buttonClass } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const Ctx = createContext<{ open: (a: Audience) => void; isOpen: boolean }>({ open: () => {}, isOpen: false });
export const useRegistration = () => useContext(Ctx);

export const AUDIENCE_ICON = { investor: Landmark, institution: Building2, individual: UserRound };

export function RegistrationProvider({ children }: { children: React.ReactNode }) {
  const [audience, setAudience] = useState<Audience | null>(null);
  const open = useCallback((a: Audience) => setAudience(a), []);
  return (
    <Ctx.Provider value={{ open, isOpen: !!audience }}>
      {children}
      <Dialog.Root open={!!audience} onOpenChange={(o) => !o && setAudience(null)}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-primary/70 backdrop-blur-[2px] data-[state=open]:animate-in" />
          <Dialog.Content className="fixed inset-x-0 bottom-0 z-50 max-h-[94dvh] overflow-y-auto rounded-t-[20px] bg-white p-6 shadow-2xl focus:outline-none sm:inset-auto sm:left-1/2 sm:top-1/2 sm:max-h-[90dvh] sm:w-[min(720px,calc(100vw-48px))] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-md sm:p-8">
            {audience && (
              <>
                <div className="mb-6 flex items-start justify-between gap-4">
                  <div>
                    <p className="eyebrow text-accent-strong">Free registration</p>
                    <Dialog.Title className="mt-1 text-2xl font-semibold tracking-tight text-primary">{AUDIENCE_COPY[audience].title}</Dialog.Title>
                    <Dialog.Description className="mt-1 text-sm text-muted-foreground">{AUDIENCE_COPY[audience].intro}</Dialog.Description>
                  </div>
                  <Dialog.Close className="grid size-9 shrink-0 place-items-center rounded-full border border-border text-muted-foreground hover:bg-surface-muted" aria-label="Close">
                    <X className="size-4" />
                  </Dialog.Close>
                </div>
                <div className="mb-5"><AudienceTabs value={audience} onChange={setAudience} /></div>
                <RegistrationForm key={audience} audience={audience} onDone={() => setAudience(null)} compact />
              </>
            )}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </Ctx.Provider>
  );
}

export function RegisterButton({ audience, className, variant = "primary", children }: {
  audience: Audience; className?: string; variant?: Parameters<typeof buttonClass>[0]; children?: React.ReactNode;
}) {
  const { open } = useRegistration();
  return (
    <button type="button" onClick={() => open(audience)} className={cn(buttonClass(variant, "md"), className)}>
      {children ?? (audience === "investor" ? "Register as Investor" : audience === "institution" ? "Register Institution" : "Register as Individual")}
    </button>
  );
}
