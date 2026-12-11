import { ChartColumn } from "lucide-react";

import { EmptyState } from "@/components/empty-state";
import { formatNumber, formatPrice } from "@/lib/format";

import { DashboardSection } from "./dashboard-section";
import type { DashboardTopProduct } from "./types";

/**
 * Энэ сард хамгийн их зарагдсан бараа. Хэвтээ зурвас нь хамгийн их
 * борлуулалттай бараатай харьцуулсан харьцааг харуулна.
 */
export function TopProducts({ items }: { items: DashboardTopProduct[] }) {
  const max = items.reduce((peak, item) => Math.max(peak, item.quantity), 0);

  return (
    <DashboardSection
      title="Эрэлттэй бараа"
      meta={items.length > 0 ? "Энэ сар" : undefined}
      href="/products"
      linkLabel="Бараа"
    >
      {items.length === 0 ? (
        <EmptyState
          icon={ChartColumn}
          title="Борлуулалт хараахан алга"
          description="Энэ сард бараа зарагдмагц эрэлтийн эрэмбэ энд гарна."
          className="py-10"
        />
      ) : (
        <ul className="divide-y divide-line">
          {items.map((item) => (
            <li key={item.productId} className="space-y-1.5 px-4 py-2.5">
              <div className="flex items-baseline justify-between gap-3 text-sm">
                <span className="min-w-0 flex-1 truncate text-ink">{item.name}</span>
                <span className="shrink-0 tabular-nums text-ink">
                  {formatNumber(item.quantity)} ш
                </span>
              </div>
              <div className="flex items-center gap-3">
                <span
                  className="h-1.5 flex-1 overflow-hidden rounded-full bg-canvas"
                  role="img"
                  aria-label={`${item.name}: ${formatNumber(item.quantity)} ширхэг`}
                >
                  <span
                    className="block h-full rounded-full bg-ink"
                    style={{ width: `${max > 0 ? Math.max(4, (item.quantity / max) * 100) : 0}%` }}
                  />
                </span>
                <span className="shrink-0 text-xs tabular-nums text-muted">
                  {formatPrice(item.amount)}
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </DashboardSection>
  );
}
