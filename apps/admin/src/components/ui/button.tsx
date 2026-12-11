import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { LoaderCircle } from "lucide-react";

import { cn } from "@/lib/cn";

type Variant = "primary" | "secondary" | "ghost" | "danger";
type Size = "sm" | "md" | "icon";

/**
 * Бүх товч нэг радиус (`--radius-control`), нэг шилжилт, нэг фокус.
 * Хуудасны толгой ба хэрэгслийн мөрний товч үргэлж `sm`, формын үндсэн
 * товч `md` байна.
 */
const base =
  "inline-flex shrink-0 items-center justify-center gap-1.5 rounded-[var(--radius-control)] " +
  "font-medium whitespace-nowrap " +
  "transition-[background-color,border-color,color,box-shadow,transform] " +
  "duration-[160ms] ease-[var(--ease-out-soft)] " +
  "active:scale-[0.98] motion-reduce:active:scale-100 " +
  "disabled:pointer-events-none disabled:opacity-50";

const variants: Record<Variant, string> = {
  primary: "bg-ink text-surface hover:bg-ink-soft",
  secondary:
    "border border-line bg-surface text-ink shadow-[var(--shadow-panel)] " +
    "hover:border-line-strong hover:bg-canvas",
  ghost: "text-ink-soft hover:bg-canvas hover:text-ink",
  danger: "bg-accent text-white hover:brightness-105",
};

const sizes: Record<Size, string> = {
  sm: "h-8 px-3 text-[13px]",
  md: "h-9 px-4 text-[13px]",
  icon: "size-8",
};

type SharedProps = {
  variant?: Variant;
  size?: Size;
  className?: string;
  children: ReactNode;
};

export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  className,
  children,
  disabled,
  ...props
}: SharedProps & { loading?: boolean } & ComponentProps<"button">) {
  return (
    <button
      className={cn(base, variants[variant], sizes[size], className)}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <LoaderCircle className="size-3.5 shrink-0 animate-spin" aria-hidden />
      ) : null}
      {children}
    </button>
  );
}

export function ButtonLink({
  variant = "primary",
  size = "md",
  className,
  children,
  ...props
}: SharedProps & ComponentProps<typeof Link>) {
  return (
    <Link className={cn(base, variants[variant], sizes[size], className)} {...props}>
      {children}
    </Link>
  );
}
