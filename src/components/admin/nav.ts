import type { Viewer } from "@/lib/auth";
import type { NavItem } from "@/components/dashboard/nav";

const ALL: (NavItem & { perm?: string })[] = [
  { href: "/admin", label: "Overview", exact: true, perm: "reports.read" },
  { href: "/admin/investors", label: "Investors", perm: "investors.manage" },
  { href: "/admin/institutions", label: "Institutions", perm: "institutions.manage" },
  { href: "/admin/individuals", label: "Individuals", perm: "individuals.read" },
  { href: "/admin/events", label: "Events and check-in", perm: "events.manage" },
  { href: "/admin/projects", label: "YGIC projects and judging", perm: "projects.read_all" },
  { href: "/admin/programme", label: "Torchbearer Programme", perm: "programme.manage" },
  { href: "/admin/payments", label: "Payments and refunds", perm: "payments.manage" },
  { href: "/admin/homepage", label: "Homepage announcement", perm: "content.manage" },
  { href: "/admin/media", label: "Media library", perm: "media.manage" },
  { href: "/admin/targets", label: "Internal targets", perm: "content.manage" },
  { href: "/admin/support", label: "Support tickets", perm: "support.manage" },
  { href: "/admin/users", label: "Users and roles", perm: "roles.manage" },
  { href: "/admin/audit", label: "Audit log", perm: "audit.read" },
];

export function adminNav(v: Viewer): NavItem[] {
  return ALL.filter((i) => !i.perm || v.can(i.perm)).map(({ perm: _p, ...i }) => i);
}
