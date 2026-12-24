import { DashboardShell } from "@/components/dashboard/shell";
import { navFor } from "@/components/dashboard/navs";
import { requireViewer } from "@/lib/auth";

export default async function IndividualLayout({ children }: { children: React.ReactNode }) {
  const viewer = await requireViewer("/dashboard/individual");
  const { nav } = navFor({ ...viewer, roles: viewer.roles.filter((r) => r !== "investor" && r !== "institution") });
  return <DashboardShell viewer={viewer} nav={nav} area="Individual">{children}</DashboardShell>;
}
