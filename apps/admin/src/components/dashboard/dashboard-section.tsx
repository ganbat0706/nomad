import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";

import { cn } from "@/lib/cn";

/**
 * Самбарын нэг блок — нарийн хүрээтэй, сүүдэргүй карт. Гарчиг, нэмэлт
 * тоо, баруун дээд буланд холбоос.
 */
export function DashboardSection({
  title,
  meta,
  href,
  linkLabel,
  children,
  className,
}: {
  title: string;
  meta?: string;
  href?: string;
  linkLabel?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("panel flex min-w-0 flex-col", className)} aria-label={title}>
      <header className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
        <div className="flex min-w-0 items-baseline gap-2">
          <h2 className="t-section truncate text-ink">{title}</h2>
          {meta ? <span className="shrink-0 text-xs text-muted tabular-nums">{meta}</span> : null}
        </div>
        {href ? (
          <Link
            href={href}
            className="inline-flex shrink-0 items-center gap-1 rounded-[var(--radius-control)] px-1.5 py-1 text-xs font-medium text-muted transition-colors hover:bg-canvas hover:text-ink"
          >
            {linkLabel ?? "Бүгдийг харах"}
            <ArrowRight className="size-3.5" aria-hidden />
          </Link>
        ) : null}
      </header>
      <div className="min-w-0 flex-1">{children}</div>
    </section>
  );
}
