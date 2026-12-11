"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

import type { Density } from "@/components/data-table-states";
import { DensityToggle } from "@/components/density-toggle";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { formatNumber } from "@/lib/format";

const PAGE_SIZES = [20, 50, 100];

/** Серверийн талын хуудаслалт — `count` нь backend-ийн нийт мөрийн тоо. */
export function DataTablePagination({
  pageNo,
  pageSize,
  count,
  onPageChange,
  onPageSizeChange,
  density,
  onDensityChange,
  disabled,
}: {
  pageNo: number;
  pageSize: number;
  count: number;
  onPageChange: (pageNo: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
  density?: Density;
  onDensityChange?: (density: Density) => void;
  disabled?: boolean;
}) {
  const pageCount = pageSize > 0 ? Math.max(1, Math.ceil(count / pageSize)) : 1;
  const current = Math.min(pageNo, pageCount);
  const from = count === 0 ? 0 : (current - 1) * pageSize + 1;
  const to = Math.min(current * pageSize, count);

  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-line px-4 py-2.5">
      <p className="t-meta tabular-nums">
        {count === 0 ? (
          "Мөр алга"
        ) : (
          <>
            <span className="font-medium text-ink-soft">
              {formatNumber(from)}–{formatNumber(to)}
            </span>{" "}
            / нийт {formatNumber(count)}
          </>
        )}
      </p>

      <div className="flex items-center gap-2">
        {onPageSizeChange ? (
          <label className="hidden items-center gap-1.5 t-meta sm:flex">
            <span>Мөр</span>
            <Select
              className="h-8 w-[4.5rem] pl-2.5 pr-7 text-xs"
              value={pageSize}
              onChange={(event) => onPageSizeChange(Number(event.target.value))}
              disabled={disabled}
              aria-label="Нэг хуудсанд харуулах мөрийн тоо"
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

        <span className="px-1 t-meta tabular-nums">
          {current} / {pageCount}
        </span>

        <div className="flex items-center gap-1">
          <Button
            variant="secondary"
            size="icon"
            type="button"
            aria-label="Өмнөх хуудас"
            disabled={disabled || current <= 1}
            onClick={() => onPageChange(current - 1)}
          >
            <ChevronLeft className="size-4" aria-hidden />
          </Button>
          <Button
            variant="secondary"
            size="icon"
            type="button"
            aria-label="Дараах хуудас"
            disabled={disabled || current >= pageCount}
            onClick={() => onPageChange(current + 1)}
          >
            <ChevronRight className="size-4" aria-hidden />
          </Button>
        </div>
      </div>
    </div>
  );
}
