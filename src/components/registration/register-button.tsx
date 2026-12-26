import Link from "next/link";
import { buttonClass } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { Audience } from "@/lib/validation/registration";

/** Takes the visitor to the registration page for their account type. */
export function RegisterButton({ audience, className, variant = "primary", children }: {
  audience: Audience; className?: string; variant?: Parameters<typeof buttonClass>[0]; children?: React.ReactNode;
}) {
  return (
    <Link href={`/register?type=${audience}`} className={cn(buttonClass(variant, "md"), className)}>
      {children ?? (audience === "investor" ? "Register as an investor" : audience === "institution" ? "Register your institution" : "Register")}
    </Link>
  );
}
