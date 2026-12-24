import Link from "next/link";
import Image from "next/image";
import { ImageIcon, Video } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Photo } from "@/lib/media";

export function Section({ id, tone = "light", className, children }: { id?: string; tone?: "light" | "muted" | "navy" | "white" | "warm"; className?: string; children: React.ReactNode }) {
  return (
    <section id={id} className={cn("py-10 md:py-14",
      tone === "muted" && "bg-surface-muted", tone === "warm" && "bg-surface-warm", tone === "white" && "bg-white", tone === "navy" && "bg-primary text-white", className)}>
      <div className="container-page">{children}</div>
    </section>
  );
}

/** Section title with a short gold rule, in the style of institutional portals. `eyebrow` is accepted for compatibility but not shown. */
export function SectionHeading({ title, intro, tone = "light", align = "left", className }: {
  eyebrow?: string; title: React.ReactNode; intro?: React.ReactNode; tone?: "light" | "navy"; align?: "left" | "center"; className?: string;
}) {
  return (
    <div className={cn("max-w-3xl", align === "center" && "mx-auto text-center", className)}>
      <h2 className={cn("h-section text-[1.55rem] md:text-[1.9rem]", tone === "navy" ? "text-white" : "text-primary")}>{title}</h2>
      <span className={cn("mt-2.5 block h-[3px] w-14 bg-accent", align === "center" && "mx-auto")} aria-hidden />
      {intro && <p className={cn("mt-3 text-[0.95rem] leading-relaxed", tone === "navy" ? "text-white/75" : "text-muted-foreground")}>{intro}</p>}
    </div>
  );
}

/** Bordered box with a title bar, as used on government and university portals. */
export function Panel({ title, action, className, bodyClassName, children, tone = "navy" }: {
  title: React.ReactNode; action?: React.ReactNode; className?: string; bodyClassName?: string; children: React.ReactNode; tone?: "navy" | "gold" | "programme";
}) {
  return (
    <section className={cn("flex flex-col overflow-hidden rounded-md border border-border bg-white", className)}>
      <header className={cn("flex items-center justify-between gap-3 px-4 py-2.5 text-white", tone === "gold" ? "bg-accent-strong" : tone === "programme" ? "bg-programme" : "bg-primary")}>
        <h2 className="text-[0.95rem] font-semibold">{title}</h2>
        {action && <div className="text-xs font-medium text-white/85 [&_a:hover]:text-white [&_a]:underline-offset-2 [&_a:hover]:underline">{action}</div>}
      </header>
      <div className={cn("flex-1 p-4", bodyClassName)}>{children}</div>
    </section>
  );
}

/** Placeholder for an asset still to be supplied (partner logos, official documents). */
export function MediaSlot({ label, kind = "photo", tone = "navy", className }: { label: string; kind?: "photo" | "video"; tone?: "navy" | "light"; className?: string }) {
  const Icon = kind === "video" ? Video : ImageIcon;
  return (
    <div role="img" aria-label={`Placeholder: ${label}`} className={cn("relative flex items-end overflow-hidden rounded-sm",
      tone === "navy" ? "photo-slot border border-white/10" : "photo-slot-light border border-dashed border-border-strong", className)}>
      <div className={cn("m-3 inline-flex items-center gap-2 px-2.5 py-1 text-xs font-medium", tone === "navy" ? "bg-primary/80 text-white/85" : "bg-white text-muted-foreground")}>
        <Icon className="size-3.5 text-accent-strong" aria-hidden /> {label}
      </div>
    </div>
  );
}

export function Figure({ photo, className, sizes = "50vw", priority }: { photo: Photo; className?: string; sizes?: string; priority?: boolean }) {
  return (
    <figure className={className}>
      <div className="relative aspect-[3/2] overflow-hidden rounded-sm bg-surface-muted">
        <Image src={photo.src} alt={photo.alt} fill sizes={sizes} className="object-cover" priority={priority} />
      </div>
      <figcaption className="mt-2 text-xs text-subtle-foreground">{photo.caption}</figcaption>
    </figure>
  );
}

export function Disclaimer({ children, tone = "light" }: { children: React.ReactNode; tone?: "light" | "navy" }) {
  return (
    <p className={cn("border-l-2 pl-4 text-sm leading-relaxed", tone === "navy" ? "border-accent/60 text-white/70" : "border-accent text-muted-foreground")}>{children}</p>
  );
}

export function PageHero({ eyebrow: _eyebrow, title, intro, children, tone = "navy", photo, crumbs }: {
  eyebrow: string; title: React.ReactNode; intro?: React.ReactNode; children?: React.ReactNode; tone?: "navy" | "programme" | "gold"; photo?: Photo; crumbs?: string;
}) {
  return (
    <section className={cn("relative overflow-hidden text-white", tone === "programme" ? "bg-programme" : "bg-primary")}>
      {photo && (
        <>
          <Image src={photo.src} alt="" fill priority sizes="100vw" className="object-cover" />
          <div className={cn("absolute inset-0", tone === "programme" ? "bg-gradient-to-r from-[#3d0f1b]/95 via-[#5a1828]/85 to-[#5a1828]/40" : "hero-shade")} aria-hidden />
        </>
      )}
      <div className="container-page relative py-10 md:py-14">
        {crumbs && <p className="mb-4 text-xs text-white/65"><Link href="/" className="hover:text-white hover:underline">Home</Link> <span className="mx-1.5">/</span> {crumbs}</p>}
        <h1 className="display max-w-4xl text-[2rem] md:text-[2.8rem]">{title}</h1>
        {intro && <p className="mt-3 max-w-2xl text-base leading-relaxed text-white/85 md:text-[1.05rem]">{intro}</p>}
        {children && <div className="mt-6">{children}</div>}
        
      </div>
    </section>
  );
}
