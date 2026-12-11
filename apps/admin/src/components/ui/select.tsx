import type { ComponentProps } from "react";
import { ChevronDown } from "lucide-react";

import { cn } from "@/lib/cn";

/** Input-тэй яг нэг өндөр, радиус, хүрээтэй сонгогч. */
export function Select({
  className,
  children,
  invalid,
  ...props
}: ComponentProps<"select"> & { invalid?: boolean }) {
  return (
    <div className="relative">
      <select
        className={cn(
          "h-9 w-full appearance-none rounded-[var(--radius-control)] border border-line " +
            "bg-surface pl-3 pr-8 text-[13px] leading-5 text-ink " +
            "transition-[border-color,box-shadow] duration-[160ms] ease-[var(--ease-out-soft)] " +
            "hover:border-line-strong focus:border-ink " +
            "focus:shadow-[0_0_0_3px_rgba(22,21,15,0.06)] focus-visible:outline-none " +
            "disabled:cursor-not-allowed disabled:bg-canvas disabled:text-muted",
          invalid && "border-accent hover:border-accent",
          className,
        )}
        aria-invalid={invalid || undefined}
        {...props}
      >
        {children}
      </select>
      <ChevronDown
        className="pointer-events-none absolute right-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted"
        aria-hidden
      />
    </div>
  );
}
