import { PackageCheck } from "lucide-react";

import { EmptyState } from "@/components/empty-state";
import { cn } from "@/lib/cn";
import { formatNumber } from "@/lib/format";

import { DashboardSection } from "./dashboard-section";
import type { DashboardLowStockItem } from "./types";

/** Үлдэгдэл дууссан/дуусах дөхсөн вариантууд. */
export function LowStockList({ items }: { items: DashboardLowStockItem[] }) {
  return (
    <DashboardSection
      title="Дуусаж буй бараа"
      meta={items.length > 0 ? `${formatNumber(items.length)} SKU` : undefined}
      href="/inventory"
      linkLabel="Агуулах"
    >
      {items.length === 0 ? (
        <EmptyState
          icon={PackageCheck}
          title="Үлдэгдэл хэвийн"
          description="Одоогоор дуусах дөхсөн бараа алга."
          className="py-10"
        />
      ) : (
        <ul className="divide-y divide-line">
          {items.map((item) => (
            <li
              key={item.variantId}
              className="flex items-center justify-between gap-3 px-4 py-2 text-sm"
            >
              <span className="min-w-0 flex-1 truncate font-mono text-xs text-ink">
                {item.sku || "SKU байхгүй"}
              </span>
              <span
                className={cn(
                  "shrink-0 rounded-full border px-2 py-0.5 text-xs font-medium tabular-nums",
                  item.available <= 0
                    ? "border-accent/30 bg-accent-soft text-accent"
                    : "border-warning/30 bg-warning-soft text-warning",
                )}
              >
                {item.available <= 0 ? "Дууссан" : `${formatNumber(item.available)} ш`}
              </span>
            </li>
          ))}
        </ul>
      )}
    </DashboardSection>
  );
}
