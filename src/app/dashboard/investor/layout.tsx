import { DashboardShell } from "@/components/dashboard/shell";
import { MemberGate } from "@/components/dashboard/member-gate";
import { INVESTOR_NAV } from "@/components/dashboard/navs";
import { requireRole } from "@/lib/auth";

export default async function InvestorLayout({ children }: { children: React.ReactNode }) {
  const viewer = await requireRole("investor", "/dashboard/investor");
  return <DashboardShell viewer={viewer} nav={INVESTOR_NAV} area="Investor"><MemberGate viewer={viewer}>{children}</MemberGate></DashboardShell>;
}
