import { DashboardShell } from "@/components/dashboard/shell";
import { MemberGate } from "@/components/dashboard/member-gate";
import { INSTITUTION_NAV } from "@/components/dashboard/navs";
import { requireRole } from "@/lib/auth";

export default async function InstitutionLayout({ children }: { children: React.ReactNode }) {
  const viewer = await requireRole("institution", "/dashboard/institution");
  return <DashboardShell viewer={viewer} nav={INSTITUTION_NAV} area="Institution"><MemberGate viewer={viewer}>{children}</MemberGate></DashboardShell>;
}
