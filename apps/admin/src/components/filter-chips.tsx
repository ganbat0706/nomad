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
 * Жагсаалтын төлөвийн шүүлтүүр — тусдаа хөвөх pill биш, нэг хайрцагт
 * багтсан сегмент хяналт. Нэг хайрцаг нь «энэ бол НЭГ асуулт (төлөв?),
 * хариулт нь нэг л байна» гэдгийг хэлбэрээрээ хэлнэ; сонгогдсон хэсэг
 * ivory тавиур дээрээс цагаанаар «өргөгдөнө» — хар блок биш, тайван.
 * Бүх жагсаалт үүнийг ашигласнаар шүүлтүүр хаана ч нэг хэлбэртэй.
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
    <div
      role="group"
      aria-label={label}
      className="inline-flex h-8 max-w-full items-center gap-0.5 overflow-x-auto rounded-[var(--radius-control)] border border-line bg-canvas p-0.5"
    >
      {options.map((option) => {
        const active = value === option.value;
        return (
          <button
            key={option.value || "all"}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.value)}
            className={cn(
              "inline-flex h-full shrink-0 items-center gap-1.5 whitespace-nowrap rounded-[4px] px-2.5 text-xs font-medium",
              "transition-[background-color,color,box-shadow] duration-[160ms] ease-[var(--ease-out-soft)]",
              active
                ? "bg-surface text-ink shadow-[var(--shadow-panel)] ring-1 ring-line"
                : "text-muted hover:text-ink",
            )}
          >
            {option.label}
            {option.count !== undefined ? (
              <span className={cn("tabular-nums", active ? "text-muted" : "text-muted-soft")}>
                {option.count}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
