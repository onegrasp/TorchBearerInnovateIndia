import Link from "next/link";
import { Bell, LogOut } from "lucide-react";
import { Logo } from "@/components/marketing/logo";
import { logout } from "@/server/actions/auth";
import { createClient } from "@/lib/supabase/server";
import type { Viewer } from "@/lib/auth";
import { DashboardNav, type NavItem } from "./nav";

export async function DashboardShell({ viewer, nav, area, children }: { viewer: Viewer; nav: NavItem[]; area: string; children: React.ReactNode }) {
  const supabase = await createClient();
  const { count } = await supabase.from("notifications").select("*", { count: "exact", head: true }).eq("user_id", viewer.id).is("read_at", null);
  return (
    <div className="min-h-dvh bg-surface-muted lg:grid lg:grid-cols-[272px_1fr]">
      <aside className="hidden bg-[#071631] lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col">
        <div className="flex h-[72px] items-center border-b border-white/10 px-5"><Logo tone="light" /></div>
        <p className="px-6 pb-1 pt-6 text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-white/45">{area}</p>
        <div className="min-h-0 flex-1 overflow-y-auto"><DashboardNav items={nav} /></div>
        <div className="flex items-center gap-3 border-t border-white/10 p-4">
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-accent text-sm font-semibold text-primary" aria-hidden>{initials(viewer.fullName)}</span>
          <span className="min-w-0 text-sm"><span className="block truncate font-semibold text-white">{viewer.fullName}</span><span className="block truncate text-xs text-white/55">{viewer.email}</span></span>
        </div>
      </aside>
      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex h-[72px] items-center justify-between gap-4 border-b border-border bg-white px-4 md:px-8">
          <div className="flex items-center gap-3 lg:hidden"><Logo /></div>
          <p className="hidden text-sm text-muted-foreground lg:block"><span className="font-semibold text-primary">{area}</span><span className="mx-2 text-border-strong">/</span>Torchbearer Innovate India</p>
          <div className="flex items-center gap-2">
            <Link href="/dashboard/notifications" className="relative grid size-10 place-items-center rounded-md border border-border hover:bg-surface-muted" aria-label={`Notifications${count ? `, ${count} unread` : ""}`}>
              <Bell className="size-4" aria-hidden />
              {!!count && <span className="absolute -right-1 -top-1 grid min-w-5 place-items-center rounded-full bg-programme px-1 text-[0.65rem] font-semibold text-white">{count}</span>}
            </Link>
            <Link href="/" className="hidden rounded-md border border-border px-3 py-2 text-sm font-semibold hover:bg-surface-muted sm:block">Website</Link>
            <form action={logout}><button className="flex h-10 items-center gap-2 rounded-md border border-border px-3 text-sm font-semibold hover:bg-surface-muted"><LogOut className="size-4" aria-hidden /><span className="hidden sm:inline">Log out</span></button></form>
          </div>
        </header>
        <div className="border-b border-border bg-white lg:hidden"><DashboardNav items={nav} mobile /></div>
        <main id="main" className="mx-auto max-w-[1200px] px-4 py-8 md:px-8 md:py-10">{children}</main>
      </div>
    </div>
  );
}

export function PageTitle({ title, description, action }: { title: string; description?: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div><h1 className="serif text-[1.75rem] font-semibold tracking-[-0.01em] text-primary md:text-[2.1rem]">{title}</h1>{description && <p className="mt-1.5 max-w-2xl text-muted-foreground">{description}</p>}</div>
      {action}
    </div>
  );
}

function initials(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]?.toUpperCase()).join("") || "U";
}
