import Link from "next/link";
import { cn } from "@/lib/utils";

/** Wordmark used until the official Torchbearer Innovate India logo file is supplied. */
export function Logo({ tone = "dark", className }: { tone?: "dark" | "light"; className?: string }) {
  const light = tone === "light";
  return (
    <Link href="/" className={cn("group inline-flex items-center gap-3", className)} aria-label="Torchbearer Innovate India home">
      <span aria-hidden className={cn("grid size-9 place-items-center sm:size-10", light ? "bg-white/10 ring-1 ring-white/25" : "bg-primary")}>
        <svg viewBox="0 0 32 32" className="size-7" fill="none">
          <path d="M16 3.5c3.2 3.4 4.4 6 3.7 8.6-.5 1.8-1.9 3-3.7 3.4-1.8-.4-3.2-1.6-3.7-3.4-.7-2.6.5-5.2 3.7-8.6Z" fill="#C89B3C" />
          <path d="M16 8.2c1.3 1.6 1.8 2.8 1.5 3.9-.2.8-.8 1.3-1.5 1.5-.7-.2-1.3-.7-1.5-1.5-.3-1.1.2-2.3 1.5-3.9Z" fill="#F3D79A" />
          <path d="M11.5 16.5h9l-1.6 3H13.1l-1.6-3Z" fill="#fff" />
          <path d="M13.4 20.5h5.2l-1.3 8h-2.6l-1.3-8Z" fill="#fff" opacity=".85" />
        </svg>
      </span>
      <span className="whitespace-nowrap leading-none">
        <span className={cn("serif block text-[1.08rem] font-semibold sm:text-[1.22rem] tracking-[-0.01em]", light ? "text-white" : "text-primary")}>Torchbearer</span>
        <span className={cn("mt-1 block text-[0.6rem] font-semibold uppercase tracking-[0.28em]", light ? "text-accent" : "text-accent-strong")}>Innovate India</span>
      </span>
    </Link>
  );
}
