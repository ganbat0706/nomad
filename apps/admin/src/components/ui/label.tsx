import type { ComponentProps } from "react";

import { cn } from "@/lib/cn";

export function Label({ className, children, ...props }: ComponentProps<"label">) {
  return (
    <label
      className={cn("block text-xs font-medium text-ink-soft", className)}
      {...props}
    >
      {children}
    </label>
  );
}
