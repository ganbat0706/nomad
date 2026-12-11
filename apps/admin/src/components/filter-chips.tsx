"use client";

import { cn } from "@/lib/cn";

export type FilterChip<T extends string> = {
  /** Хоосон мөр = "бүгд" */
  value: T;
  label: string;
  /** Баруун талд гарах тоо — мэдэгдэж байвал */
  count?: number;
};

/**
 * Жагсаалтын дээд талын шүүлтүүрийн товчнууд.
 * Хүснэгт бүр нэг хэлээр шүүгдэхийн тулд бүх жагсаалт үүнийг ашиглана.
 */
export function FilterChips<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  /** Дэлгэц уншигчид зориулсан бүлгийн нэр, ж: "Filter by status" */
  label: string;
  value: T;
  options: FilterChip<T>[];
  onChange: (value: T) => void;
}) {
  return (
    <div className="flex flex-wrap gap-1.5" role="group" aria-label={label}>
      {options.map((option) => {
        const active = value === option.value;
        return (
          <button
            key={option.value || "all"}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.value)}
            className={cn(
              "inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-colors",
              active
                ? "border-ink bg-ink text-surface"
                : "border-line-strong text-ink-soft hover:border-ink hover:text-ink",
            )}
          >
            {option.label}
            {option.count !== undefined ? (
              <span
                className={cn(
                  "tabular-nums",
                  active ? "text-surface/70" : "text-muted-soft",
                )}
              >
                {option.count}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
