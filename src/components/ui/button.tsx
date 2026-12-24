import Link from "next/link";
import { cn } from "@/lib/utils";

type Variant = "primary" | "gold" | "programme" | "outline" | "ghost" | "light" | "danger";
type Size = "sm" | "md" | "lg";

const variants: Record<Variant, string> = {
  primary: "bg-primary text-white hover:bg-primary-2 border border-primary",
  gold: "bg-accent text-primary hover:bg-[#b88a2e] border border-accent",
  programme: "bg-programme text-white hover:bg-[#8d2b42] border border-programme",
  outline: "bg-surface text-primary border border-border-strong hover:border-primary hover:bg-white",
  ghost: "bg-transparent text-primary hover:bg-surface-muted border border-transparent",
  light: "bg-white/10 text-white border border-white/25 hover:bg-white/15 hover:border-white/40",
  danger: "bg-danger text-white hover:bg-[#8b1f27] border border-danger",
};
const sizes: Record<Size, string> = {
  sm: "h-9 px-3.5 text-sm gap-1.5",
  md: "h-11 px-5 text-[0.95rem] gap-2",
  lg: "h-13 px-6 text-base gap-2.5",
};

export function buttonClass(variant: Variant = "primary", size: Size = "md", className?: string) {
  return cn(
    "inline-flex items-center justify-center rounded-md font-semibold transition-colors duration-150 whitespace-nowrap",
    "disabled:opacity-50 disabled:pointer-events-none",
    variants[variant], sizes[size], className,
  );
}

export function Button({ variant, size, className, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: Size }) {
  return <button className={buttonClass(variant, size, className)} {...props} />;
}

export function ButtonLink({ variant, size, className, href, ...props }: React.ComponentProps<typeof Link> & { variant?: Variant; size?: Size }) {
  return <Link href={href} className={buttonClass(variant, size, className)} {...props} />;
}
