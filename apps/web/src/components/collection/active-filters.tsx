"use client";

import { X } from "lucide-react";
import type { ColorOption } from "@/lib/types";
import { sizeLabel } from "@/lib/format";
import {
  clearFilters,
  hasActiveFilters,
  priceLabel,
  toggleColor,
  toggleSize,
  type Filters,
} from "./filters";
import { useFilterNav } from "./use-filter-nav";

interface Chip {
  key: string;
  label: string;
  remove: () => Filters;
}

/** Идэвхтэй шүүлтүүрүүд чип хэлбэрээр — тус бүрийг салгаж арилгана */
export function ActiveFilters({ filters, colors }: { filters: Filters; colors: ColorOption[] }) {
  const { navigate } = useFilterNav();
  if (!hasActiveFilters(filters)) return null;

  const colorName = (value: string) => colors.find((c) => c.value === value)?.name ?? value;

  const chips: Chip[] = [
    ...filters.colors.map((c) => ({
      key: `color-${c}`,
      label: colorName(c),
      remove: () => toggleColor(filters, c),
    })),
    ...filters.sizes.map((s) => ({
      key: `size-${s}`,
      label: sizeLabel(s),
      remove: () => toggleSize(filters, s),
    })),
  ];

  if (filters.minPrice !== null || filters.maxPrice !== null) {
    chips.push({
      key: "price",
      label: priceLabel(filters.minPrice, filters.maxPrice),
      remove: () => ({ ...filters, minPrice: null, maxPrice: null }),
    });
  }

  return (
    <div className="flex flex-wrap items-center gap-2" aria-label="Active filters">
      {chips.map((chip) => (
        <button
          key={chip.key}
          type="button"
          onClick={() => navigate(chip.remove())}
          aria-label={`Remove ${chip.label}`}
          className="group inline-flex h-9 items-center gap-1.5 rounded-full border border-line-strong bg-ivory pl-3 pr-2 text-xs transition-colors duration-300 hover:border-ink"
        >
          {chip.label}
          <X className="size-3.5 text-muted transition-colors duration-300 group-hover:text-ink" aria-hidden />
        </button>
      ))}
      <button
        type="button"
        onClick={() => navigate(clearFilters(filters))}
        className="h-9 px-2 text-xs text-muted underline underline-offset-4 transition-colors duration-300 hover:text-ink"
      >
        Clear all
      </button>
    </div>
  );
}
