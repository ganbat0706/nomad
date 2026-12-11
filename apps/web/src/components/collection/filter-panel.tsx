"use client";

import { useId } from "react";
import { Check } from "lucide-react";
import type { ColorOption, SizeValue } from "@/lib/types";
import { sizeLabel } from "@/lib/format";
import { cn } from "@/lib/cn";
import {
  PRICE_RANGES,
  isPriceRangeActive,
  setPriceRange,
  toggleColor,
  toggleSize,
  type Filters,
} from "./filters";
import { useFilterNav } from "./use-filter-nav";

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  const id = useId();
  return (
    <div role="group" aria-labelledby={id} className="border-t border-line py-6 first:border-t-0 first:pt-0">
      <p id={id} className="eyebrow mb-4 text-muted">
        {title}
      </p>
      {children}
    </div>
  );
}

/** Мөр хэлбэрийн сонголт (өнгө, үнэ) — тэмдэг + шошго, 44px хүрэх талбай */
function CheckRow({
  active,
  onClick,
  leading,
  children,
  ...aria
}: {
  active: boolean;
  onClick: () => void;
  leading?: React.ReactNode;
  children: React.ReactNode;
  "aria-label"?: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "group flex min-h-11 w-full items-center gap-3 py-1.5 text-left text-sm transition-colors duration-300",
        active ? "text-ink" : "text-muted hover:text-ink",
      )}
      {...aria}
    >
      <span
        aria-hidden
        className={cn(
          "flex size-4 shrink-0 items-center justify-center border transition-colors duration-300",
          active ? "border-ink bg-ink" : "border-line-strong group-hover:border-ink",
        )}
      >
        {active && <Check className="size-3 text-ivory" strokeWidth={3} />}
      </span>
      {leading}
      <span className="flex-1">{children}</span>
    </button>
  );
}

/**
 * Өнгө / хэмжээ / үнийн сонголт. Desktop-ийн хажуугийн багана болон утасны
 * bottom sheet хоёулаа энэ нэг компонентыг ашиглана.
 */
export function FilterPanel({
  colors,
  sizes,
  filters,
}: {
  colors: ColorOption[];
  sizes: SizeValue[];
  filters: Filters;
}) {
  const { navigate: apply, isPending } = useFilterNav();

  return (
    <div
      aria-busy={isPending}
      className={cn("transition-opacity duration-300", isPending && "opacity-60")}
    >
      <Group title="Color">
        <ul className="-my-1.5">
          {colors.map((color) => (
            <li key={color.value}>
              <CheckRow
                active={filters.colors.includes(color.value)}
                onClick={() => apply(toggleColor(filters, color.value))}
                leading={
                  <span
                    aria-hidden
                    className="size-4 shrink-0 rounded-full ring-1 ring-inset ring-ink/15"
                    style={{ backgroundColor: color.hex }}
                  />
                }
              >
                {color.name}
              </CheckRow>
            </li>
          ))}
        </ul>
      </Group>

      <Group title="Size">
        <ul className="flex flex-wrap gap-2">
          {sizes.map((size) => {
            const active = filters.sizes.includes(size);
            return (
              <li key={size}>
                <button
                  type="button"
                  aria-pressed={active}
                  onClick={() => apply(toggleSize(filters, size))}
                  className={cn(
                    "h-11 min-w-11 rounded-full border px-3 text-xs font-medium tabular-nums",
                    "transition-colors duration-300 ease-[var(--ease-out-soft)]",
                    active
                      ? "border-ink bg-ink text-ivory"
                      : "border-line-strong bg-ivory text-ink hover:border-ink",
                  )}
                >
                  {sizeLabel(size)}
                </button>
              </li>
            );
          })}
        </ul>
      </Group>

      <Group title="Price">
        <ul className="-my-1.5">
          {PRICE_RANGES.map((range) => (
            <li key={range.label}>
              <CheckRow
                active={isPriceRangeActive(filters, range)}
                onClick={() => apply(setPriceRange(filters, range))}
              >
                <span className="tabular-nums">{range.label}</span>
              </CheckRow>
            </li>
          ))}
        </ul>
      </Group>
    </div>
  );
}
