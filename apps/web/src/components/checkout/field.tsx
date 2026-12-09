import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * Захиалгын формын талбарууд. Label, алдаа, aria холболтыг нэг газар
 * шийдсэн тул хэсэг бүр зөвхөн утга, алдааг дамжуулахад хангалттай.
 */

const inputClass =
  "h-12 w-full border bg-paper px-3 text-base text-ink placeholder:text-muted/60 " +
  "transition-colors focus:border-ink focus:outline-none md:text-sm " +
  "aria-[invalid=true]:border-accent";

interface FieldShellProps {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  optional?: boolean;
  className?: string;
  children: (a11y: {
    id: string;
    "aria-invalid": true | undefined;
    "aria-describedby": string | undefined;
  }) => ReactNode;
}

function FieldShell({ id, label, error, hint, optional, className, children }: FieldShellProps) {
  const describedBy = [error && `${id}-error`, hint && `${id}-hint`].filter(Boolean).join(" ") || undefined;
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-xs font-medium text-ink">
        {label}
        {optional && <span className="ml-1 font-normal text-muted">(optional)</span>}
      </label>
      {children({ id, "aria-invalid": error ? true : undefined, "aria-describedby": describedBy })}
      {hint && !error && (
        <p id={`${id}-hint`} className="mt-1.5 text-xs text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-xs text-accent">
          {error}
        </p>
      )}
    </div>
  );
}

type InputExtras = Omit<ComponentProps<"input">, "id" | "className" | "aria-invalid" | "aria-describedby">;

export function TextField({
  id,
  label,
  error,
  hint,
  optional,
  className,
  ...input
}: Omit<FieldShellProps, "children"> & InputExtras) {
  return (
    <FieldShell id={id} label={label} error={error} hint={hint} optional={optional} className={className}>
      {(a11y) => <input {...a11y} {...input} className={cn(inputClass, error && "border-accent")} />}
    </FieldShell>
  );
}

type SelectExtras = Omit<ComponentProps<"select">, "id" | "className" | "aria-invalid" | "aria-describedby">;

export function SelectField({
  id,
  label,
  error,
  hint,
  optional,
  className,
  options,
  placeholder = "Select…",
  ...select
}: Omit<FieldShellProps, "children"> &
  SelectExtras & { options: readonly string[]; placeholder?: string }) {
  return (
    <FieldShell id={id} label={label} error={error} hint={hint} optional={optional} className={className}>
      {(a11y) => (
        <select
          {...a11y}
          {...select}
          className={cn(inputClass, "appearance-none bg-no-repeat pr-10", error && "border-accent")}
          style={{
            backgroundImage:
              "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'><path d='M1 1l5 5 5-5' fill='none' stroke='%230d0d0d' stroke-width='1.5'/></svg>\")",
            backgroundPosition: "right 0.875rem center",
          }}
        >
          <option value="">{placeholder}</option>
          {options.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
      )}
    </FieldShell>
  );
}

type TextareaExtras = Omit<ComponentProps<"textarea">, "id" | "className" | "aria-invalid" | "aria-describedby">;

export function TextareaField({
  id,
  label,
  error,
  hint,
  optional,
  className,
  ...textarea
}: Omit<FieldShellProps, "children"> & TextareaExtras) {
  return (
    <FieldShell id={id} label={label} error={error} hint={hint} optional={optional} className={className}>
      {(a11y) => (
        <textarea
          {...a11y}
          {...textarea}
          rows={3}
          className={cn(inputClass, "h-auto resize-none py-3", error && "border-accent")}
        />
      )}
    </FieldShell>
  );
}

/** Дугаарласан алхамын гарчиг — "01 Contact" */
export function CheckoutSection({
  step,
  title,
  children,
}: {
  step: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section aria-labelledby={`checkout-step-${step}`} className="border-t border-line pt-8 first:border-t-0 first:pt-0">
      <h2 id={`checkout-step-${step}`} className="flex items-baseline gap-3 font-display text-base tracking-tight">
        <span className="text-xs text-muted">{step}</span>
        {title}
      </h2>
      <div className="mt-6">{children}</div>
    </section>
  );
}
