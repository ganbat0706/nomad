import type { ReactNode } from "react";
import { Inbox, type LucideIcon } from "lucide-react";

import { cn } from "@/lib/cn";

/**
 * Хоосон төлөв — жагсаалт хоосон байхад хоосон дэлгэц үлдээхгүй.
 * Гунигтай биш: юу хийхийг зөвлөж, боломжтой бол товч санал болгоно.
 * Дүрсний хайрцаг 8px радиустай — админд дугуй (pill) хэлбэр хэрэглэхгүй.
 */
export function EmptyState({
  title = "Nothing found",
  description,
  icon: Icon = Inbox,
  action,
  className,
}: {
  title?: string;
  description?: string;
  icon?: LucideIcon;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-3 px-6 py-16 text-center",
        className,
      )}
    >
      <span
        aria-hidden
        className="flex size-10 items-center justify-center rounded-[var(--radius-panel)] border border-line bg-canvas text-muted"
      >
        <Icon className="size-[18px]" />
      </span>
      <div className="max-w-sm space-y-1">
        <p className="t-section text-ink">{title}</p>
        {description ? <p className="text-muted">{description}</p> : null}
      </div>
      {action ? <div className="pt-1">{action}</div> : null}
    </div>
  );
}
