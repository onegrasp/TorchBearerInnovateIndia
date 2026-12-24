import { DashboardShell } from "@/components/dashboard/shell";
import { JUDGE_NAV } from "@/components/dashboard/navs";
import { requireRole } from "@/lib/auth";

export default async function JudgeLayout({ children }: { children: React.ReactNode }) {
  const viewer = await requireRole("evaluator", "/dashboard/judge");
  const nav = viewer.roles.includes("individual") ? [...JUDGE_NAV, { href: "/dashboard/individual", label: "My individual dashboard" }] : JUDGE_NAV;
  return <DashboardShell viewer={viewer} nav={nav} area="Judge">{children}</DashboardShell>;
}
