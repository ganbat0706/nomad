"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";

const TABS = [
  { id: "shipping", label: "Shipping", text: "[TBD: delivery terms, times and prices]" },
  { id: "returns", label: "Returns", text: "[TBD: return terms and window]" },
];

/** Сагсны drawer доторх хүргэлт/буцаалтын богино лавлагаа (mockup §Сагсны drawer) */
export function ShippingTabs() {
  const [active, setActive] = useState(TABS[0].id);
  const current = TABS.find((tab) => tab.id === active) ?? TABS[0];

  return (
    <div className="mb-4 border-b border-line pb-4">
      <div role="tablist" aria-label="Shipping and returns" className="flex gap-2">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={tab.id === active}
            onClick={() => setActive(tab.id)}
            className={cn(
              "min-h-10 rounded-full border px-3.5 text-sm font-semibold transition-colors duration-200",
              tab.id === active
                ? "border-ink bg-ink text-ivory"
                : "border-line text-ink hover:border-ink",
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <p className="mt-3 text-sm text-muted">{current.text}</p>
    </div>
  );
}
