"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Award, Bookmark, Building2, CalendarDays, Compass, CreditCard, FileBarChart, Gavel, GraduationCap, Image as ImageIcon, KanbanSquare,
  IdCard, Landmark, LayoutDashboard, LifeBuoy, Lightbulb, Megaphone, QrCode, ScrollText, Search, ShieldCheck, Target, UserPlus, UserRound, Users, type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

export type NavItem = { href: string; label: string; exact?: boolean };

const ICONS: [RegExp, LucideIcon][] = [
  [/support/, LifeBuoy], [/pass$/, IdCard], [/enrol/, UserPlus], [/projects|submissions/i, Lightbulb], [/discover$/, Compass], [/investor\/discover/, Search], [/events/, CalendarDays],
  [/programme/, GraduationCap], [/certificates/, Award], [/payments/, CreditCard], [/profile/, UserRound], [/saved/, Bookmark],
  [/pipeline/, KanbanSquare], [/students|individuals/, Users], [/invite/, QrCode], [/reports/, FileBarChart], [/admin\/investors/, Landmark],
  [/institutions/, Building2], [/media/, ImageIcon], [/targets/, Target], [/homepage/, Megaphone], [/users/, ShieldCheck], [/audit/, ScrollText], [/judge/, Gavel],
];
const iconFor = (i: NavItem) => (i.exact ? (i.href.includes("judge") ? Gavel : LayoutDashboard) : ICONS.find(([r]) => r.test(i.href))?.[1] ?? LayoutDashboard);

export function DashboardNav({ items, mobile }: { items: NavItem[]; mobile?: boolean }) {
  const path = usePathname();
  const active = (i: NavItem) => (i.exact ? path === i.href : path === i.href || path.startsWith(i.href + "/"));
  if (mobile) {
    return (
      <nav aria-label="Dashboard" className="flex gap-1 overflow-x-auto px-3 py-2">
        {items.map((i) => (
          <Link key={i.href} href={i.href} aria-current={active(i) ? "page" : undefined}
            className={cn("shrink-0 rounded-md px-3 py-1.5 text-sm font-medium", active(i) ? "bg-primary text-white" : "text-muted-foreground hover:bg-surface-muted")}>{i.label}</Link>
        ))}
      </nav>
    );
  }
  return (
    <nav aria-label="Dashboard" className="grid gap-0.5 px-3 py-2">
      {items.map((i) => {
        const Icon = iconFor(i);
        const on = active(i);
        return (
          <Link key={i.href} href={i.href} aria-current={on ? "page" : undefined}
            className={cn("relative flex items-center gap-3 rounded-md px-3 py-2.5 text-[0.88rem] font-medium transition-colors",
              on ? "bg-white/[0.09] text-white before:absolute before:inset-y-1.5 before:left-0 before:w-[3px] before:rounded-r before:bg-accent" : "text-white/70 hover:bg-white/[0.05] hover:text-white")}>
            <Icon className={cn("size-[18px] shrink-0", on ? "text-accent" : "text-white/50")} aria-hidden />{i.label}
          </Link>
        );
      })}
    </nav>
  );
}
