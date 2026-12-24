"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Building2, ChevronDown, Landmark, Menu, Trophy, UserRound, X } from "lucide-react";
import { Logo } from "./logo";
import { AUDIENCE_ICON, useRegistration } from "@/components/registration/registration-modal";
import { buttonClass } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { SITE } from "@/lib/site";
import { Mail, Phone } from "lucide-react";

const YGIC_LINKS = [
  { href: "/ygic", label: "About YGIC" },
  { href: "/ygic/how-it-works", label: "Application process" },
  { href: "/events", label: "Events" },
  { href: "/ygic#results", label: "Results" },
];
const MAIN = [
  { href: "/institutions", label: "Institutions", icon: Building2 },
  { href: "/investors", label: "Investors", icon: Landmark },
  { href: "/individuals", label: "Individuals", icon: UserRound },
];
const NAV_BOX = "group inline-flex h-11 items-center gap-2 rounded-md border-[1.5px] border-primary/25 bg-white px-3 text-[0.92rem] font-semibold text-primary shadow-sm transition-colors hover:border-primary hover:bg-primary hover:text-white xl:px-5";
const NAV_BOX_ON = "border-primary bg-primary text-white";
const NAV_ICON = "hidden size-4 text-accent-strong group-hover:text-accent xl:block";
const PILL = "inline-flex h-7 items-center gap-1.5 rounded-full border border-white/25 px-3 font-medium text-white hover:border-white hover:bg-white hover:text-primary";
const UTILITY = [
  { href: "/about", label: "About" },
  { href: "/blogs", label: "Blogs" },
  { href: "/media", label: "Media and press" },
  { href: "/contact", label: "Contact" },
];

export function SiteHeader({ signedIn, dashboardHref }: { signedIn: boolean; dashboardHref: string }) {
  const path = usePathname();
  const [menu, setMenu] = useState(false);
  const [reg, setReg] = useState(false);
  const [ygic, setYgic] = useState(false);
  const regRef = useRef<HTMLDivElement>(null);
  const ygicRef = useRef<HTMLDivElement>(null);
  const ygicActive = path.startsWith("/ygic") || path.startsWith("/events");
  const { open } = useRegistration();

  useEffect(() => {
    const onDoc = (e: MouseEvent) => { if (!regRef.current?.contains(e.target as Node)) setReg(false); if (!ygicRef.current?.contains(e.target as Node)) setYgic(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { setReg(false); setMenu(false); setYgic(false); } };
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
        <div className="container-page flex h-10 items-center justify-between text-[0.78rem] text-white/75">
          <p>An initiative of <span className="font-semibold text-white">{SITE.org}</span></p>
          <nav aria-label="Secondary" className="flex items-center gap-2.5 xl:gap-3">
            {UTILITY.map((l) => <Link key={l.href} href={l.href} className={cn(PILL, path === l.href && "border-white bg-white text-primary")}>{l.label}</Link>)}
            <span className="h-3.5 w-px bg-white/25" aria-hidden />
            <a href={SITE.phoneHref} className="inline-flex items-center gap-1.5 hover:text-white"><Phone className="size-3.5" aria-hidden />{SITE.phone}</a>
            <a href={`mailto:${SITE.email}`} className="inline-flex items-center gap-1.5 hover:text-white"><Mail className="size-3.5" aria-hidden />{SITE.email}</a>
            <span className="h-3.5 w-px bg-white/25" aria-hidden />
            {signedIn
              ? <Link href={dashboardHref} className="inline-flex h-7 items-center rounded-full bg-accent px-4 font-semibold text-primary hover:bg-white">My dashboard</Link>
              : <Link href="/login" className="inline-flex h-7 items-center rounded-full bg-accent px-4 font-semibold text-primary hover:bg-white">Log in</Link>}
          </nav>
        </div>
      </div>
      <div className="container-page flex h-[72px] items-center justify-between gap-3">
        <Logo />
        <nav aria-label="Main" className="hidden items-center gap-2 lg:flex xl:gap-3">
          <div ref={ygicRef} className="relative flex"
            onPointerEnter={(e) => { if (e.pointerType === "mouse") setYgic(true); }}
            onPointerLeave={(e) => { if (e.pointerType === "mouse") setYgic(false); }}
            onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setYgic(false); }}>
            <button type="button" aria-expanded={ygic} aria-controls="ygic-menu" onClick={(e) => {
              // A mouse click keeps the hover-opened menu open; touch and keyboard toggle it.
              const mouse = e.detail > 0 && window.matchMedia("(hover: hover)").matches;
              setYgic((v) => mouse || !v);
            }}
              className={cn(NAV_BOX, ygicActive && NAV_BOX_ON)}>
              <Trophy className={cn(NAV_ICON, ygicActive && "text-accent")} aria-hidden />
              YGIC <ChevronDown className="size-4" aria-hidden />
            </button>
            {ygic && (
              <div className="absolute left-0 top-full z-50 pt-2">
              <ul id="ygic-menu" className="w-60 rounded-md border border-border bg-white p-1.5 shadow-xl shadow-primary/10">
                {YGIC_LINKS.map((l) => (
                  <li key={l.href}><Link href={l.href} onClick={() => setYgic(false)} aria-current={path === l.href ? "page" : undefined}
                    className="block rounded-md px-3 py-2.5 text-sm font-medium text-primary hover:bg-surface-muted">{l.label}</Link></li>
                ))}
              </ul>
              </div>
            )}
          </div>
          {MAIN.map((l) => (
            <Link key={l.href} href={l.href} aria-current={path.startsWith(l.href) ? "page" : undefined}
              className={cn(NAV_BOX, path.startsWith(l.href) && NAV_BOX_ON)}>
              <l.icon className={cn(NAV_ICON, path.startsWith(l.href) && "text-accent")} aria-hidden />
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
            {[{ href: "/", label: "Home" }, ...YGIC_LINKS, ...MAIN, ...UTILITY].map((l) => (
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
