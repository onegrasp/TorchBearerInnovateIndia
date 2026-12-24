import { DashboardShell } from "@/components/dashboard/shell";
import { adminNav } from "@/components/admin/nav";
import { requireStaff } from "@/lib/auth";

export const metadata = { title: "Admin", robots: { index: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const viewer = await requireStaff();
  return <DashboardShell viewer={viewer} nav={adminNav(viewer)} area="Admin control centre">{children}</DashboardShell>;
}
