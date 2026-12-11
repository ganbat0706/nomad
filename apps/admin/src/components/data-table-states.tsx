"use client";

import { CircleExclamationPoint, RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";

/** Мөрийн өндрийн хоёр горим — нягт нь админд илүү олон мөр багтаана. */
export type Density = "compact" | "comfortable";

/**
 * 13/20 текст дээр compact = 36px, comfortable = 44px мөр. Хэвтээ зай
 * баганын хооронд 32px болж, ойролцоо утгатай багана (үнэ, тоо) нийлэхгүй.
 */
export const DENSITY_CELL: Record<Density, string> = {
  compact: "px-4 py-2",
  comfortable: "px-4 py-3",
};

/**
 * Анхны ачаалалт — spinner биш, жинхэнэ хүснэгтийн зохион байгуулалттай
 * таарсан саарал мөрүүд. Өргөн нь багана бүрт өөр — жигд өнгө нүд гэмтээдэг.
 * Хуудас солих / дахин шүүх үед энэ БИШ, одоо байгаа мөрүүд бүдгэрч үлдэнэ
 * (`LoadingBar`) — ингэснээр дэлгэц анивчихгүй.
 */
export function SkeletonRows({
  columnCount,
  rowCount = 8,
  density,
}: {
  columnCount: number;
  rowCount?: number;
  density: Density;
}) {
  const widths = ["w-28", "w-40", "w-16", "w-32", "w-20", "w-24"];
  return (
    <>
      {Array.from({ length: rowCount }).map((_, rowIndex) => (
        <tr key={rowIndex}>
          {Array.from({ length: columnCount }).map((__, cellIndex) => (
            <td
              key={cellIndex}
              className={cn("border-b border-line-soft", DENSITY_CELL[density])}
            >
              <span
                className={cn(
                  "shimmer block h-3 max-w-full rounded-[3px]",
                  widths[(rowIndex + cellIndex) % widths.length],
                )}
                style={{ animationDelay: `${(rowIndex % 3) * 120}ms` }}
              />
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}

/**
 * Дахин ачаалж буйг заах 2px зурвас — хэрэгслийн мөрний доод ирмэгт
 * гүйнэ. Мөрүүд байрандаа үлддэг тул ажилтан хаана байснаа алдахгүй.
 */
export function LoadingBar() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="progress-line pointer-events-none absolute inset-x-0 top-0 z-20"
    >
      <span className="sr-only">Loading</span>
    </div>
  );
}

/** Алдааны төлөв — мессеж нь backend-ийн `responseMsg`. */
export function TableError({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div className="flex flex-col items-center gap-3 px-6 py-16 text-center">
      <span
        aria-hidden
        className="flex size-10 items-center justify-center rounded-[var(--radius-panel)] border border-accent/20 bg-accent-soft/60 text-accent"
      >
        <CircleExclamationPoint className="size-[18px]" />
      </span>
      <div className="max-w-sm space-y-1">
        <p className="t-section text-ink">Could not load data</p>
        <p className="text-muted">{message}</p>
      </div>
      {onRetry ? (
        <Button variant="secondary" size="sm" type="button" onClick={onRetry} className="mt-1">
          <RefreshCw className="size-3.5" aria-hidden />
          Try again
        </Button>
      ) : null}
    </div>
  );
}
