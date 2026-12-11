import type { LucideIcon } from "lucide-react";

/** Хяналтын самбарын тоон карт — шошго, дүн, нэг мөр тайлбар. */
export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
}: {
  label: string;
  value: string;
  hint?: string;
  icon: LucideIcon;
}) {
  return (
    <div className="panel flex items-start justify-between gap-3 p-4">
      <div className="min-w-0 space-y-1">
        <p className="t-label truncate">{label}</p>
        <p className="font-display text-[1.375rem] font-extrabold leading-7 tracking-tight text-ink tabular-nums">
          {value}
        </p>
        {hint ? <p className="truncate text-xs text-muted-soft">{hint}</p> : null}
      </div>
      <span
        aria-hidden
        className="flex size-8 shrink-0 items-center justify-center rounded-[var(--radius-control)] border border-line bg-canvas text-muted"
      >
        <Icon className="size-4" />
      </span>
    </div>
  );
}
