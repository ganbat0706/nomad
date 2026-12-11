import type { ReactNode } from "react";

import { Label } from "@/components/ui/label";
import { cn } from "@/lib/cn";

/** Формын нэг мөр — label, тайлбар, алдааны мессеж (монголоор). */
export function FormField({
  label,
  htmlFor,
  error,
  hint,
  required,
  children,
  className,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  hint?: string;
  required?: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <Label htmlFor={htmlFor}>
        {label}
        {required ? (
          <span className="ml-0.5 text-accent" aria-hidden>
            *
          </span>
        ) : null}
      </Label>
      {children}
      {error ? (
        <p className="text-xs leading-snug text-accent" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p className="text-xs leading-snug text-muted-soft">{hint}</p>
      ) : null}
    </div>
  );
}
