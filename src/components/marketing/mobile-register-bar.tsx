import Link from "next/link";
import { buttonClass } from "@/components/ui/button";

/** Persistent register action on small screens. */
export function MobileRegisterBar() {
  return (
    <>
      <div className="h-[72px] lg:hidden" aria-hidden />
      <div className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-[2fr_1fr] gap-2 border-t border-border bg-white px-3 py-2.5 lg:hidden">
        <Link href="/register" className={buttonClass("primary", "md")}>Register</Link>
        <Link href="/login" className={buttonClass("outline", "md")}>Log in</Link>
      </div>
    </>
  );
}
