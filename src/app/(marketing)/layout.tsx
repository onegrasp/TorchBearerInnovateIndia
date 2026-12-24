import { SiteHeader } from "@/components/marketing/site-header";
import { SiteFooter } from "@/components/marketing/site-footer";
import { RegistrationProvider } from "@/components/registration/registration-modal";
import { MobileRegisterBar } from "@/components/marketing/mobile-register-bar";
import { getViewer, homeFor } from "@/lib/auth";

export default async function MarketingLayout({ children }: { children: React.ReactNode }) {
  const viewer = await getViewer();
  return (
    <RegistrationProvider>
      <SiteHeader signedIn={!!viewer} dashboardHref={viewer ? homeFor(viewer) : "/login"} />
      <main id="main">{children}</main>
      <SiteFooter />
      {!viewer && <MobileRegisterBar />}
    </RegistrationProvider>
  );
}
