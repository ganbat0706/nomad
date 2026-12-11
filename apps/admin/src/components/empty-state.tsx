import type { ReactNode } from "react";
import { Inbox, type LucideIcon } from "lucide-react";

import { cn } from "@/lib/cn";

/**
 * Хоосон төлөв — жагсаалт хоосон байхад хоосон дэлгэц үлдээхгүй.
 * Гунигтай биш: юу хийхийг зөвлөж, боломжтой бол товч санал болгоно.
 */
export function EmptyState({
  title = "Мэдээлэл олдсонгүй",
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
        "flex flex-col items-center justify-center gap-3 px-6 py-14 text-center",
        className,
      )}
    >
      <span
        aria-hidden
        className="flex size-10 items-center justify-center rounded-full border border-line bg-canvas text-muted-soft"
      >
        <Icon className="size-4" />
      </span>
      <div className="max-w-sm space-y-1">
        <p className="t-section text-ink">{title}</p>
        {description ? (
          <p className="leading-relaxed text-muted">{description}</p>
        ) : null}
      </div>
      {action ? <div className="pt-1">{action}</div> : null}
    </div>
  );
}
