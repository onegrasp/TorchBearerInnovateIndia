import { cn } from "@/lib/utils";

type Tone = "neutral" | "info" | "success" | "warning" | "danger" | "gold" | "programme";
const tones: Record<Tone, string> = {
  neutral: "bg-surface-muted text-muted-foreground border-border",
  info: "bg-info-soft text-info border-[#c6cfe0]",
  success: "bg-success-soft text-success border-[#bfdccb]",
  warning: "bg-warning-soft text-warning border-[#efd9a8]",
  danger: "bg-danger-soft text-danger border-[#f0c3c6]",
  gold: "bg-accent-soft text-accent-strong border-[#e6d3ad]",
  programme: "bg-programme-soft text-programme border-[#ecc8d0]",
};

export function Badge({ tone = "neutral", className, children }: { tone?: Tone; className?: string; children: React.ReactNode }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-sm border px-2 py-0.5 text-xs font-semibold", tones[tone], className)}>
      {children}
    </span>
  );
}

const STATUS_TONE: Record<string, Tone> = {
  draft: "neutral", pending: "warning", submitted: "info", screening: "info", under_review: "info",
  needs_clarification: "warning", needs_information: "warning", eligible: "success", shortlisted: "gold",
  presentation_scheduled: "gold", presented: "gold", award_decision: "gold", closed: "neutral", withdrawn: "neutral",
  verified: "success", approved: "success", active: "success", rejected: "danger", suspended: "danger",
  registered: "success", waitlisted: "warning", confirmed: "success", checked_in: "success", attended: "success",
  cancelled: "neutral", registration_open: "success", published: "info", full: "warning", completed: "neutral",
  application: "info", awaiting_payment: "warning", in_progress: "info", paid: "success", captured: "success",
  failed: "danger", created: "neutral", not_started: "neutral", scheduled: "info", awaiting_student: "warning",
  not_applicable: "neutral", granted: "success", declined: "danger", not_required: "neutral", valid: "success",
  revoked: "danger", accepted: "success", introduction_requested: "info", meeting_requested: "info", open: "info",
  resolved: "success", not_onboarded: "neutral", assigned: "info", conflict_declared: "warning",
};

/** Status badge with a text label (never colour alone). */
export function StatusBadge({ status, label }: { status: string; label?: string }) {
  const text = label ?? status.replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase());
  return (
    <Badge tone={STATUS_TONE[status] ?? "neutral"}>
      <span aria-hidden className="size-1.5 rounded-full bg-current opacity-80" />
      {text}
    </Badge>
  );
}
