import { cn } from "@/lib/utils";

export const inputClass =
  "block w-full rounded-md border border-border-strong bg-white px-3.5 py-2.5 text-[0.95rem] text-foreground " +
  "placeholder:text-subtle-foreground/80 focus:border-primary focus:outline-none focus:ring-2 focus:ring-accent/50 " +
  "aria-[invalid=true]:border-danger aria-[invalid=true]:ring-danger/20 disabled:bg-surface-muted";

export function Field({ id, label, hint, error, required, children, className }: {
  id: string; label: React.ReactNode; hint?: React.ReactNode; error?: string; required?: boolean; children: React.ReactNode; className?: string;
}) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <label htmlFor={id} className="block text-sm font-semibold text-foreground">
        {label} {required ? <span className="text-danger" aria-hidden>*</span> : <span className="font-normal text-subtle-foreground">(optional)</span>}
      </label>
      {children}
      {hint && !error && <p id={`${id}-hint`} className="text-xs text-muted-foreground">{hint}</p>}
      {error && <p id={`${id}-error`} className="text-xs font-semibold text-danger">{error}</p>}
    </div>
  );
}

export function describedBy(id: string, error?: string, hint?: unknown) {
  return error ? `${id}-error` : hint ? `${id}-hint` : undefined;
}

export function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={cn(inputClass, props.className)} />;
}
export function Textarea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea rows={4} {...props} className={cn(inputClass, "leading-relaxed", props.className)} />;
}
export function Select({ className, ...props }: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div className="relative">
      <select {...props} className={cn(inputClass, "appearance-none pr-10", className)} />
      <svg aria-hidden viewBox="0 0 12 8" className="pointer-events-none absolute right-3.5 top-1/2 h-2 w-3 -translate-y-1/2 text-muted-foreground"><path d="M1 1l5 5 5-5" stroke="currentColor" strokeWidth="1.6" fill="none" /></svg>
    </div>
  );
}

/** Checkbox chips for multi-select (keyboard accessible native checkboxes). */
export function ChipGroup({ name, legend, options, values, onChange, required, error }: {
  name: string; legend: string; options: readonly { value: string; label: string }[]; values: string[];
  onChange: (v: string[]) => void; required?: boolean; error?: string;
}) {
  return (
    <fieldset className="space-y-2">
      <legend className="text-sm font-semibold text-foreground">
        {legend} {required ? <span className="text-danger" aria-hidden>*</span> : <span className="font-normal text-subtle-foreground">(optional)</span>}
      </legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => {
          const checked = values.includes(o.value);
          return (
            <label key={o.value} className={cn(
              "cursor-pointer select-none rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-accent",
              checked ? "border-primary bg-primary text-white" : "border-border-strong bg-white text-foreground hover:border-primary")}>
              <input type="checkbox" name={name} value={o.value} checked={checked} className="sr-only"
                onChange={(e) => onChange(e.target.checked ? [...values, o.value] : values.filter((x) => x !== o.value))} />
              {o.label}
            </label>
          );
        })}
      </div>
      {error && <p className="text-xs font-semibold text-danger">{error}</p>}
    </fieldset>
  );
}
