"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, Menu, X } from "lucide-react";
import { Logo } from "./logo";
import { AUDIENCE_ICON, useRegistration } from "@/components/registration/registration-modal";
import { buttonClass } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { SITE } from "@/lib/site";
import { Mail, Phone } from "lucide-react";

const MAIN = [
  { href: "/ygic", label: "YGIC" },
  { href: "/awards", label: "Torchbearer Awards" },
  { href: "/torchbearer-programme", label: "Mentoring" },
  { href: "/events", label: "Events" },
  { href: "/institutions", label: "Institutions" },
  { href: "/investors", label: "Investors" },
  { href: "/individuals", label: "Individuals" },
];
const UTILITY = [
  { href: "/about", label: "About" },
  { href: "/media", label: "Media and press" },
  { href: "/contact", label: "Contact" },
];

export function SiteHeader({ signedIn, dashboardHref }: { signedIn: boolean; dashboardHref: string }) {
  const path = usePathname();
  const [menu, setMenu] = useState(false);
  const [reg, setReg] = useState(false);
  const regRef = useRef<HTMLDivElement>(null);
  const { open } = useRegistration();

  useEffect(() => {
    const onDoc = (e: MouseEvent) => { if (!regRef.current?.contains(e.target as Node)) setReg(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { setReg(false); setMenu(false); } };
    document.addEventListener("mousedown", onDoc); document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", onDoc); document.removeEventListener("keydown", onKey); };
  }, []);

  const RegisterMenu = (
    <div ref={regRef} className="relative">
      <button type="button" aria-haspopup="menu" aria-expanded={reg} onClick={() => setReg((v) => !v)} className={buttonClass("primary", "sm", "h-10 px-4")}>
        Register <ChevronDown className="size-4" aria-hidden />
      </button>
      {reg && (
        <div role="menu" className="absolute right-0 top-12 z-50 w-72 rounded-md border border-border bg-white p-1.5 shadow-xl shadow-primary/10">
          {(["investor", "institution", "individual"] as const).map((a) => {
            const Icon = AUDIENCE_ICON[a];
            return (
              <button key={a} role="menuitem" type="button" onClick={() => { setReg(false); open(a); }}
                className="flex w-full items-start gap-3 rounded-md px-3 py-2.5 text-left hover:bg-surface-muted focus-visible:bg-surface-muted">
                <Icon className="mt-0.5 size-5 text-accent-strong" aria-hidden />
                <span>
                  <span className="block text-sm font-semibold uppercase tracking-wide text-primary">{a === "investor" ? "Investors" : a === "institution" ? "Institutions" : "Individuals"}</span>
                  <span className="block text-xs text-muted-foreground">{a === "investor" ? "Companies, angels, VCs, partners" : a === "institution" ? "Schools, colleges, universities" : "Students, founders, researchers"}</span>
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );

  return (
    <header className="sticky top-0 z-40 bg-white shadow-[0_1px_0_var(--border)]">
      <div className="hidden bg-primary text-white lg:block">
        <div className="container-page flex h-9 items-center justify-between text-[0.78rem] text-white/75">
          <p>An initiative of <span className="font-semibold text-white">{SITE.org}</span> · {SITE.city}</p>
          <nav aria-label="Secondary" className="flex items-center gap-5">
            {UTILITY.map((l) => <Link key={l.href} href={l.href} className={cn("hover:text-white", path === l.href && "text-white")}>{l.label}</Link>)}
            <span className="h-3.5 w-px bg-white/25" aria-hidden />
            <a href={SITE.phoneHref} className="inline-flex items-center gap-1.5 hover:text-white"><Phone className="size-3.5" aria-hidden />{SITE.phone}</a>
            <a href={`mailto:${SITE.email}`} className="inline-flex items-center gap-1.5 hover:text-white"><Mail className="size-3.5" aria-hidden />{SITE.email}</a>
            <span className="h-3.5 w-px bg-white/25" aria-hidden />
            {signedIn
              ? <Link href={dashboardHref} className="font-semibold text-accent hover:text-white">My dashboard</Link>
              : <Link href="/login" className="font-semibold text-accent hover:text-white">Log in</Link>}
          </nav>
        </div>
      </div>
      <div className="container-page flex h-[72px] items-center justify-between gap-3">
        <Logo />
        <nav aria-label="Main" className="hidden h-full items-stretch lg:flex">
          {MAIN.map((l) => (
            <Link key={l.href} href={l.href} aria-current={path.startsWith(l.href) ? "page" : undefined}
              className={cn("flex items-center border-b-[3px] border-transparent px-3 text-[0.9rem] font-medium text-foreground/80 hover:text-primary xl:px-4",
                path.startsWith(l.href) && "border-accent font-semibold text-primary")}>
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          {RegisterMenu}
          <button type="button" className="grid size-10 place-items-center rounded-md border border-border text-primary lg:hidden" aria-label={menu ? "Close menu" : "Open menu"} aria-expanded={menu} aria-controls="mobile-menu" onClick={() => setMenu((v) => !v)}>
            {menu ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>
      {menu && (
        <nav id="mobile-menu" aria-label="Mobile" onClick={(e) => { if ((e.target as HTMLElement).closest("a")) setMenu(false); }} className="max-h-[calc(100dvh-72px)] overflow-y-auto border-t border-border bg-white lg:hidden">
          <div className="container-page grid gap-1 py-4">
            {[{ href: "/", label: "Home" }, ...MAIN, ...UTILITY].map((l) => (
              <Link key={l.href} href={l.href} className="rounded-md px-2 py-3 text-base font-medium text-foreground hover:bg-surface-muted">{l.label}</Link>
            ))}
            <Link href={signedIn ? dashboardHref : "/login"} className="mt-2 rounded-md border border-border px-2 py-3 text-center font-semibold text-primary">
              {signedIn ? "My dashboard" : "Log in"}
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
