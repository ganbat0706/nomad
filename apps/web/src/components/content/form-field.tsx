import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

/** Бүх статик хуудасны формд ижил харагдах input/select/textarea стиль */
export const fieldClass =
  "w-full border border-line-strong bg-paper px-4 py-3 text-base text-ink placeholder:text-muted/70 " +
  "transition-colors duration-300 focus:border-ink focus:outline-none " +
  "aria-[invalid=true]:border-accent";

interface FieldProps {
  id: string;
  label: string;
  error?: string;
  required?: boolean;
  children: React.ReactNode;
}

/** Шошго + талбар + алдааны мөр. Алдааг `aria-describedby`-аар талбартай холбоно. */
export function Field({ id, label, error, required, children }: FieldProps) {
  return (
    <div>
      <label htmlFor={id} className="eyebrow block text-ink">
        {label}
        {required ? (
          <span aria-hidden className="ml-1 text-accent">
            *
          </span>
        ) : null}
      </label>
      <div className="mt-2">{children}</div>
      {error ? (
        <p id={`${id}-error`} role="alert" className="mt-2 text-xs text-accent">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function Input({ className, ...props }: ComponentProps<"input">) {
  return <input className={cn(fieldClass, className)} {...props} />;
}

export function Textarea({ className, ...props }: ComponentProps<"textarea">) {
  return <textarea className={cn(fieldClass, "min-h-36 resize-y", className)} {...props} />;
}

export function Select({ className, children, ...props }: ComponentProps<"select">) {
  return (
    <select className={cn(fieldClass, "appearance-none", className)} {...props}>
      {children}
    </select>
  );
}
