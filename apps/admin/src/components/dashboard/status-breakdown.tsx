import { EmptyState } from "@/components/empty-state";
import { formatNumber } from "@/lib/format";
import { ReceiptText } from "lucide-react";

import { DashboardSection } from "./dashboard-section";
import { orderStatusFill, orderStatusLabel } from "./status-meta";
import type { DashboardStatusCount } from "./types";

/**
 * Захиалгын төлөвийн задаргаа — нэг хэвтээ стак зурвас, доор нь төлөв
 * бүрийн тоо, нийтээс эзлэх хувь.
 */
export function StatusBreakdown({ items }: { items: DashboardStatusCount[] }) {
  const rows = items.filter((item) => item.count > 0);
  const total = rows.reduce((sum, item) => sum + item.count, 0);

  return (
    <DashboardSection
      title="Захиалгын төлөв"
      meta={total > 0 ? `Нийт ${formatNumber(total)}` : undefined}
      href="/orders"
    >
      {total === 0 ? (
        <EmptyState
          icon={ReceiptText}
          title="Захиалга хараахан алга"
          description="Эхний захиалга ирмэгц төлөв бүрийн задаргаа энд харагдана."
          className="py-10"
        />
      ) : (
        <div className="space-y-3 p-4">
          <div
            className="flex h-2 w-full overflow-hidden rounded-full bg-canvas"
            role="img"
            aria-label={`Захиалгын төлөвийн задаргаа: ${rows
              .map((item) => `${orderStatusLabel(item.status)} ${item.count}`)
              .join(", ")}`}
          >
            {rows.map((item) => (
              <span
                key={item.status}
                className={orderStatusFill(item.status)}
                style={{ width: `${percent(item.count, total)}%` }}
              />
            ))}
          </div>

          <ul className="divide-y divide-line">
            {rows.map((item) => (
              <li key={item.status} className="flex items-center gap-3 py-1.5 text-sm">
                <span
                  className={`size-2 shrink-0 rounded-full ${orderStatusFill(item.status)}`}
                  aria-hidden
                />
                <span className="min-w-0 flex-1 truncate text-ink">
                  {orderStatusLabel(item.status)}
                </span>
                <span className="tabular-nums text-ink">{formatNumber(item.count)}</span>
                <span className="w-12 text-right tabular-nums text-xs text-muted">
                  {percent(item.count, total).toFixed(0)}%
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </DashboardSection>
  );
}

function percent(value: number, total: number): number {
  if (total <= 0) return 0;
  return (value / total) * 100;
}
