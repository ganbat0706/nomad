"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

import type { Density } from "@/components/data-table-states";
import { DensityToggle } from "@/components/density-toggle";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { formatNumber } from "@/lib/format";

const PAGE_SIZES = [20, 50, 100];

/**
 * Хуудаслалт — цагаан хуудасны доод зурвас, мөрүүд доогуур нь гүйнэ.
 * Зүүнд «хаана байна» (муж/нийт), баруунд «яаж өөрчлөх» (мөрийн тоо, нягт,
 * хуудас) — уншихаас өөрчлөх рүү нэг чиглэлд.
 * `count` нь backend-ийн нийт мөрийн тоо.
 */
export function DataTablePagination({
  pageNo,
  pageSize,
  count,
  onPageChange,
  onPageSizeChange,
  density,
  onDensityChange,
  loading,
}: {
  pageNo: number;
  pageSize: number;
  count: number;
  onPageChange: (pageNo: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
  density?: Density;
  onDensityChange?: (density: Density) => void;
  loading?: boolean;
}) {
  const pageCount = pageSize > 0 ? Math.max(1, Math.ceil(count / pageSize)) : 1;
  const current = Math.min(pageNo, pageCount);
  const from = count === 0 ? 0 : (current - 1) * pageSize + 1;
  const to = Math.min(current * pageSize, count);

  return (
    <div className="flex shrink-0 flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-line bg-canvas px-4 py-2 sm:px-6">
      <p className="t-meta tabular-nums">
        {count === 0 ? (
          loading ? "Loading rows" : "No rows"
        ) : (
          <>
            <span className="font-medium text-ink-soft">
              {formatNumber(from)}–{formatNumber(to)}
            </span>{" "}
            of {formatNumber(count)}
          </>
        )}
      </p>

      <div className="flex items-center gap-3">
        {onPageSizeChange ? (
          <label className="hidden items-center gap-1.5 t-meta sm:flex">
            <span>Rows</span>
            <Select
              className="h-8 w-[4.5rem] pl-2.5 pr-7 text-xs"
              value={pageSize}
              onChange={(event) => onPageSizeChange(Number(event.target.value))}
              disabled={loading}
              aria-label="Rows per page"
            >
              {PAGE_SIZES.map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </Select>
          </label>
        ) : null}

        {density && onDensityChange ? (
          <DensityToggle density={density} onChange={onDensityChange} />
        ) : null}

        <div className="flex items-center gap-1">
          <Button
            variant="secondary"
            size="icon"
            type="button"
            aria-label="Previous page"
            disabled={loading || current <= 1}
            onClick={() => onPageChange(current - 1)}
          >
            <ChevronLeft className="size-4" aria-hidden />
          </Button>
          {/* Тогтмол өргөн: 9 → 10 хуудас руу шилжихэд товчнууд хөдлөхгүй */}
          <span className="min-w-[5.5rem] text-center t-meta tabular-nums">
            Page <span className="font-medium text-ink-soft">{current}</span> of {pageCount}
          </span>
          <Button
            variant="secondary"
            size="icon"
            type="button"
            aria-label="Next page"
            disabled={loading || current >= pageCount}
            onClick={() => onPageChange(current + 1)}
          >
            <ChevronRight className="size-4" aria-hidden />
          </Button>
        </div>
      </div>
    </div>
  );
}
