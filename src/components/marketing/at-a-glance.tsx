"use client";

import Image from "next/image";
import * as Dialog from "@radix-ui/react-dialog";
import { ArrowRight, Check, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useRegistration } from "@/components/registration/registration-modal";
import type { Announcement } from "@/lib/data/public";
import { photo } from "@/lib/media";

const KEY = "tii-glance-seen";
const pic = photo("awards-stage");

/** At-a-glance card that opens once per visit, a few seconds after the homepage loads. Content is edited in Admin → Homepage card. */
export function AtAGlance({ data }: { data: Announcement }) {
  const [open, setOpen] = useState(false);
  const { open: register } = useRegistration();
  useEffect(() => {
    if (sessionStorage.getItem(KEY)) return;
    const t = window.setTimeout(() => {
      // Never interrupt someone who is already registering or viewing a photo.
      if (document.querySelector('[role="dialog"]')) return;
      setOpen(true); sessionStorage.setItem(KEY, "1");
    }, Math.max(1, data.delay_seconds) * 1000);
    return () => window.clearTimeout(t);
  }, [data.delay_seconds]);
  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[60] bg-[#050b18]/60" />
        <Dialog.Content onOpenAutoFocus={(e) => e.preventDefault()} className="fixed inset-x-3 bottom-3 z-[61] max-h-[88dvh] overflow-y-auto rounded-md bg-white shadow-2xl focus:outline-none sm:inset-auto sm:left-1/2 sm:top-1/2 sm:w-[min(860px,calc(100vw-48px))] sm:-translate-x-1/2 sm:-translate-y-1/2">
          <div className="grid md:grid-cols-[0.85fr_1.15fr]">
            <div className="relative hidden min-h-full bg-primary md:block">
              <Image src={pic.src} alt={pic.alt} fill sizes="360px" className="object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#061228]/90 via-[#061228]/20 to-transparent" aria-hidden />
              <p className="absolute inset-x-5 bottom-5 text-xs text-white/80">{pic.caption}, Torchbearer Awards 2026</p>
            </div>
            <div className="p-6 md:p-8">
              <div className="flex items-start justify-between gap-4">
                <p className="eyebrow text-accent-strong">{data.eyebrow}</p>
                <Dialog.Close className="-mr-2 -mt-2 grid size-9 shrink-0 place-items-center rounded-md text-muted-foreground hover:bg-surface-muted" aria-label="Close"><X className="size-5" /></Dialog.Close>
              </div>
              <Dialog.Title className="mt-3 text-xl font-semibold leading-snug text-primary md:text-[1.45rem]">{data.title}</Dialog.Title>
              <Dialog.Description className="mt-3 text-sm leading-relaxed text-muted-foreground">{data.body}</Dialog.Description>
              <ul className="mt-5 space-y-2.5 text-sm">
                {data.highlights.map((h) => <li key={h} className="flex gap-2.5 text-foreground"><Check className="mt-0.5 size-4 shrink-0 text-accent-strong" aria-hidden />{h}</li>)}
              </ul>
              <div className="mt-7 flex flex-wrap gap-3">
                <button type="button" onClick={() => { setOpen(false); register(data.cta_audience); }} className="inline-flex h-11 items-center gap-2 rounded-md bg-primary px-5 text-sm font-semibold text-white hover:bg-primary-2">
                  {data.cta_label} <ArrowRight className="size-4" aria-hidden />
                </button>
                <Dialog.Close className="inline-flex h-11 items-center rounded-md border border-border-strong px-5 text-sm font-semibold text-primary hover:bg-surface-muted">Explore the site</Dialog.Close>
              </div>
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
