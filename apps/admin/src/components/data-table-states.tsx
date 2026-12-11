"use client";

import { CircleExclamationPoint, RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";

/** Мөрийн өндрийн хоёр горим — нягт нь админд илүү олон мөр багтаана. */
export type Density = "compact" | "comfortable";

export const DENSITY_CELL: Record<Density, string> = {
  compact: "px-4 py-2",
  comfortable: "px-4 py-3.5",
};

/**
 * Ачаалж буй төлөв — spinner биш, жинхэнэ хүснэгтийн зохион байгуулалттай
 * таарсан саарал мөрүүд. Өргөн нь багана бүрт өөр — жигд өнгө нүд гэмтээдэг.
 */
export function SkeletonRows({
  columnCount,
  rowCount = 6,
  density,
}: {
  columnCount: number;
  rowCount?: number;
  density: Density;
}) {
  const widths = ["w-24", "w-40", "w-16", "w-32", "w-20", "w-28"];
  return (
    <>
      {Array.from({ length: rowCount }).map((_, rowIndex) => (
        <tr key={rowIndex} className="border-b border-line-soft last:border-0">
          {Array.from({ length: columnCount }).map((__, cellIndex) => (
            <td key={cellIndex} className={DENSITY_CELL[density]}>
              <span
                className={cn(
                  "block h-3 rounded-full shimmer",
                  widths[(rowIndex + cellIndex) % widths.length],
                  "max-w-full",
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

/** Алдааны төлөв — мессеж нь backend-ийн `responseMsg`. */
export function TableError({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div className="flex flex-col items-center gap-3 px-6 py-12 text-center">
      <span className="flex size-9 items-center justify-center rounded-full bg-accent-soft text-accent">
        <CircleExclamationPoint className="size-4" aria-hidden />
      </span>
      <div className="space-y-1">
        <p className="t-section text-ink">Мэдээлэл ачаалж чадсангүй</p>
        <p className="max-w-md text-muted">{message}</p>
      </div>
      {onRetry ? (
        <Button variant="secondary" size="sm" type="button" onClick={onRetry}>
          <RefreshCw className="size-3.5" aria-hidden />
          Дахин оролдох
        </Button>
      ) : null}
    </div>
  );
}
