import type { ComponentProps } from "react";

import { cn } from "@/lib/cn";

/** Бүх талбар нэг өндөр (h-9), нэг радиус, нэг фокусын хэв маягтай. */
const field =
  "h-9 w-full rounded-[var(--radius-control)] border border-line bg-surface px-3 " +
  "text-[13px] leading-5 text-ink " +
  "transition-[border-color,box-shadow] duration-[160ms] ease-[var(--ease-out-soft)] " +
  "placeholder:text-muted-soft hover:border-line-strong " +
  "focus:border-ink focus:shadow-[0_0_0_3px_rgba(22,21,15,0.06)] focus-visible:outline-none " +
  "disabled:cursor-not-allowed disabled:bg-canvas disabled:text-muted";

export function Input({
  className,
  invalid,
  ...props
}: ComponentProps<"input"> & { invalid?: boolean }) {
  return (
    <input
      className={cn(field, invalid && "border-accent hover:border-accent", className)}
      aria-invalid={invalid || undefined}
      {...props}
    />
  );
}

export function Textarea({
  className,
  invalid,
  ...props
}: ComponentProps<"textarea"> & { invalid?: boolean }) {
  return (
    <textarea
      className={cn(
        field,
        "h-auto min-h-24 py-2 leading-relaxed",
        invalid && "border-accent hover:border-accent",
        className,
      )}
      aria-invalid={invalid || undefined}
      {...props}
    />
  );
}
