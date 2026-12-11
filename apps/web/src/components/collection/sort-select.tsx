"use client";

import { useId } from "react";
import { ChevronDown } from "lucide-react";
import type { SortKey } from "@/lib/catalog";
import { SORT_OPTIONS, setSort, type Filters } from "./filters";
import { useFilterNav } from "./use-filter-nav";

/** Эрэмбэлэлт — төрөлх <select>, утсан дээр системийн сонгогч нээгдэнэ */
export function SortSelect({ filters }: { filters: Filters }) {
  const { navigate } = useFilterNav();
  const id = useId();

  return (
    <div className="flex items-center gap-3">
      <label htmlFor={id} className="eyebrow hidden text-muted sm:block">
        Sort
      </label>
      <div className="relative">
        {/* Утсан дээр 44px (шүүлтүүрийн товчтой ижил өндөр), desktop дээр нягт */}
        <select
          id={id}
          value={filters.sort}
          onChange={(e) => navigate(setSort(filters, e.target.value as SortKey))}
          className="h-11 cursor-pointer appearance-none rounded-full border border-line-strong bg-ivory pl-4 pr-9 text-xs font-medium transition-colors duration-300 hover:border-ink lg:h-10"
        >
          {SORT_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <ChevronDown
          className="pointer-events-none absolute right-3 top-1/2 size-3.5 -translate-y-1/2 text-muted"
          aria-hidden
        />
      </div>
    </div>
  );
}
