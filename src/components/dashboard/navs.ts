import type { Viewer } from "@/lib/auth";
import type { NavItem } from "./nav";

export const INDIVIDUAL_NAV: NavItem[] = [
  { href: "/dashboard/individual", label: "Overview", exact: true },
  { href: "/dashboard/pass", label: "My ID pass" },
  { href: "/dashboard/individual/projects", label: "My projects" },
  { href: "/dashboard/individual/discover", label: "Discover an idea" },
  { href: "/dashboard/individual/events", label: "Events and YGIC" },
  { href: "/dashboard/individual/programme", label: "Torchbearer Programme" },
  { href: "/dashboard/individual/certificates", label: "Certificates" },
  { href: "/dashboard/individual/payments", label: "Payments" },
  { href: "/dashboard/individual/profile", label: "My profile" },
  { href: "/dashboard/support", label: "Support" },
];

export const INVESTOR_NAV: NavItem[] = [
  { href: "/dashboard/investor", label: "Overview", exact: true },
  { href: "/dashboard/pass", label: "My ID pass" },
  { href: "/dashboard/investor/discover", label: "Discover innovations" },
  { href: "/dashboard/investor/saved", label: "Saved projects" },
  { href: "/dashboard/investor/pipeline", label: "Pipeline and meetings" },
  { href: "/events", label: "YGIC events" },
  { href: "/dashboard/investor/profile", label: "Profile and preferences" },
  { href: "/dashboard/support", label: "Support" },
];

export const INSTITUTION_NAV: NavItem[] = [
  { href: "/dashboard/institution", label: "Overview", exact: true },
  { href: "/dashboard/pass", label: "My ID pass" },
  { href: "/dashboard/institution/enrol", label: "Enrol students" },
  { href: "/dashboard/institution/students", label: "Student directory" },
  { href: "/dashboard/institution/projects", label: "Innovation submissions" },
  { href: "/dashboard/institution/invite", label: "Invite students" },
  { href: "/dashboard/institution/reports", label: "Reports" },
  { href: "/events", label: "Monthly events" },
  { href: "/dashboard/support", label: "Support" },
];

export const JUDGE_NAV: NavItem[] = [
  { href: "/dashboard/judge", label: "My assignments", exact: true },
  { href: "/dashboard/support", label: "Support" },
];

export function navFor(v: Viewer): { nav: NavItem[]; area: string } {
  if (v.roles.includes("investor")) return { nav: INVESTOR_NAV, area: "Investor" };
  if (v.roles.includes("institution")) return { nav: INSTITUTION_NAV, area: "Institution" };
  const nav = [...INDIVIDUAL_NAV];
  if (v.roles.includes("evaluator")) nav.splice(1, 0, { href: "/dashboard/judge", label: "Judging" });
  if (v.isStaff) nav.unshift({ href: "/admin", label: "Admin control centre" });
  return { nav, area: "Individual" };
}
