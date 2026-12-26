import { SiteHeader } from "@/components/marketing/site-header";
import { SiteFooter } from "@/components/marketing/site-footer";
import { MobileRegisterBar } from "@/components/marketing/mobile-register-bar";
import { getViewer, homeFor } from "@/lib/auth";

export default async function MarketingLayout({ children }: { children: React.ReactNode }) {
  const viewer = await getViewer();
  return (
    <>
      <SiteHeader signedIn={!!viewer} dashboardHref={viewer ? homeFor(viewer) : "/login"} />
      <main id="main">{children}</main>
      <SiteFooter />
      {!viewer && <MobileRegisterBar />}
    </>
  );
}
