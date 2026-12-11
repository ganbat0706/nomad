"use client";

import { X } from "lucide-react";

import { FilterChips } from "@/components/filter-chips";
import { Input } from "@/components/ui/input";
import {
  ORDER_STATUS_TABS,
  type OrderStatus,
} from "@/app/(dashboard)/orders/_lib/order";

/**
 * Төлөвийн чип ба огнооны муж. Хүснэгтийн картын дотор, хэрэгслийн мөрний
 * дээр суудаг тул өөрийн хүрээгүй — утас дээр эгнээ дамжин багтана.
 */
export function OrderListFilters({
  status,
  onStatusChange,
  dateFrom,
  dateTo,
  onDateChange,
  disabled,
}: {
  status: OrderStatus | null;
  onStatusChange: (status: OrderStatus | null) => void;
  dateFrom: string;
  dateTo: string;
  onDateChange: (from: string, to: string) => void;
  disabled?: boolean;
}) {
  const hasDate = Boolean(dateFrom || dateTo);

  return (
    <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
      {/* Бүх жагсаалттай нэг хэлбэртэй байхын тулд нийтлэг сегмент хяналт */}
      <FilterChips
        label="Filter by status"
        value={status ?? ""}
        onChange={(next) => onStatusChange((next || null) as OrderStatus | null)}
        options={ORDER_STATUS_TABS.map((tab) => ({
          value: (tab.value ?? "") as string,
          label: tab.label,
        }))}
      />

      <div className="flex shrink-0 items-center gap-1.5">
        <span className="shrink-0 text-xs text-muted">Date</span>
        <Input
          id="order-date-from"
          type="date"
          aria-label="Start date"
          value={dateFrom}
          max={dateTo || undefined}
          disabled={disabled}
          onChange={(event) => onDateChange(event.target.value, dateTo)}
          className="h-8 min-w-0 flex-1 text-xs sm:w-[8.5rem] sm:flex-none"
        />
        <span className="text-xs text-muted-soft" aria-hidden>
          —
        </span>
        <Input
          id="order-date-to"
          type="date"
          aria-label="End date"
          value={dateTo}
          min={dateFrom || undefined}
          disabled={disabled}
          onChange={(event) => onDateChange(dateFrom, event.target.value)}
          className="h-8 min-w-0 flex-1 text-xs sm:w-[8.5rem] sm:flex-none"
        />
        {hasDate ? (
          <button
            type="button"
            onClick={() => onDateChange("", "")}
            aria-label="Clear date filter"
            title="Clear date filter"
            className="flex size-7 shrink-0 items-center justify-center rounded-[var(--radius-control)] text-muted transition-colors hover:bg-canvas hover:text-ink"
          >
            <X className="size-3.5" aria-hidden />
          </button>
        ) : null}
      </div>
    </div>
  );
}
