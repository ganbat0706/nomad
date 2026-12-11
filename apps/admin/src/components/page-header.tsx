import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

/**
 * Хуудасны толгой — бүх хуудсанд нэг хэв маяг:
 *   гарчиг + тайлбар | баруун талд үйлдлүүд
 *   доор нь (сонголтоор) таб эсвэл шүүлтүүрийн мөр
 * Үйлдлийн товчнууд үргэлж `size="sm"` байна.
 */
export function PageHeader({
  title,
  description,
  actions,
  tabs,
  filters,
  className,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
  /** Гарчгийн доорх табын мөр — доод хүрээтэй нэг мөр болж наалдана. */
  tabs?: ReactNode;
  /** Табын оронд эсвэл дор харагдах шүүлтүүрүүд (чип, огноо г.м.). */
  filters?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("mb-5", className)}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 space-y-0.5">
          <h1 className="t-title truncate text-ink">{title}</h1>
          {description ? (
            <p className="max-w-2xl leading-relaxed text-muted">{description}</p>
          ) : null}
        </div>
        {actions ? (
          <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>
        ) : null}
      </div>

      {tabs ? <div className="mt-3 border-b border-line">{tabs}</div> : null}
      {filters ? <div className="mt-3">{filters}</div> : null}
    </div>
  );
}
