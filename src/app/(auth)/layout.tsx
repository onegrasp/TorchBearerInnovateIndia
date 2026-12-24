import Image from "next/image";
import { Logo } from "@/components/marketing/logo";
import { RegistrationProvider } from "@/components/registration/registration-modal";
import { YGIC_2026, photo } from "@/lib/media";

const side = photo("ygic-073");

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <RegistrationProvider>
      <div className="grid min-h-dvh lg:grid-cols-[1fr_1.1fr]">
        <aside className="relative isolate hidden flex-col justify-between overflow-hidden bg-primary p-12 text-white lg:flex">
          <Image src={side.src} alt="" fill priority sizes="50vw" className="-z-10 object-cover" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#061228] via-[#061228]/80 to-[#061228]/40" aria-hidden />
          <Logo tone="light" />
          <div>
            <p className="display text-5xl leading-[1.08]">Your ideas can shape India&apos;s future.</p>
            <p className="mt-5 max-w-md text-white/80">Join the students, institutions and investors taking part in YGIC and the Torchbearer Programme.</p>
            <p className="mt-10 border-t border-white/20 pt-4 text-xs text-white/60">Photo: {side.caption}, {YGIC_2026.name}, Kadapa · An initiative of OneGrasp, Hyderabad</p>
          </div>
        </aside>
        <main id="main" className="flex flex-col bg-white px-5 py-8 sm:px-10">
          <div className="lg:hidden"><Logo /></div>
          <div className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center py-10">{children}</div>
        </main>
      </div>
    </RegistrationProvider>
  );
}
