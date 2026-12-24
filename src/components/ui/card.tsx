import { cn } from "@/lib/utils";

export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("rounded-card border border-border bg-surface", className)} {...props} />;
}

export function CardHeader({ title, description, action, className }: { title: React.ReactNode; description?: React.ReactNode; action?: React.ReactNode; className?: string }) {
  return (
    <div className={cn("flex flex-wrap items-start justify-between gap-3 border-b border-border px-5 py-4 md:px-6", className)}>
      <div className="min-w-0">
        <h2 className="text-[0.95rem] font-semibold text-primary">{title}</h2>
        {description && <p className="mt-0.5 text-sm text-muted-foreground">{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function CardBody({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("px-5 py-5 md:px-6", className)} {...props} />;
}

export function EmptyState({ icon, title, body, action }: { icon?: React.ReactNode; title: string; body: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-start gap-3 rounded-card border border-dashed border-border-strong bg-background px-6 py-8">
      {icon && <div className="grid size-10 place-items-center rounded-full bg-surface-muted text-primary">{icon}</div>}
      <div>
        <p className="font-semibold text-foreground">{title}</p>
        <p className="mt-1 max-w-prose text-sm text-muted-foreground">{body}</p>
      </div>
      {action}
    </div>
  );
}

export function MetricCard({ label, value, hint, tone = "default" }: { label: string; value: React.ReactNode; hint?: string; tone?: "default" | "gold" | "programme" }) {
  return (
    <div className={cn("rounded-card border border-border bg-surface px-5 py-4 border-t-[3px]",
      tone === "gold" ? "border-t-accent" : tone === "programme" ? "border-t-programme" : "border-t-primary")}>
      <p className="text-xs font-semibold uppercase tracking-wider text-subtle-foreground">{label}</p>
      <p className="serif mt-2 text-[2rem] font-semibold leading-none text-primary num">{value}</p>
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

export function Notice({ tone = "info", title, children }: { tone?: "info" | "warning" | "success" | "danger"; title?: string; children: React.ReactNode }) {
  const map = {
    info: "bg-info-soft border-[#c6cfe0] text-info",
    warning: "bg-warning-soft border-[#efd9a8] text-warning",
    success: "bg-success-soft border-[#bfdccb] text-success",
    danger: "bg-danger-soft border-[#f0c3c6] text-danger",
  };
  return (
    <div role={tone === "danger" ? "alert" : "status"} className={cn("rounded-md border px-4 py-3 text-sm", map[tone])}>
      {title && <p className="font-semibold">{title}</p>}
      <div className={cn(title && "mt-0.5", "text-foreground/85")}>{children}</div>
    </div>
  );
}
