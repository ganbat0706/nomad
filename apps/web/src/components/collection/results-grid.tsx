"use client";

import { useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { useFilterTransition } from "./filter-nav-provider";

type Columns = 2 | 3 | 4;

/**
 * Баганын тоо зөвхөн xl дэлгэцэнд сонгогдоно — утас 2, таблет 3 хэвээр.
 * Сонголт URL-д орохгүй: энэ нь харах тохиргоо, хуваалцах шүүлтүүр биш.
 */
const COLUMN_CLASS: Record<Columns, string> = {
  2: "grid-cols-2",
  3: "grid-cols-2 md:grid-cols-3",
  4: "grid-cols-2 md:grid-cols-3 xl:grid-cols-4",
};

/**
 * Сүлжээний зай — skeleton, хайлт, санал болгох хэсэг ижил утгыг давтана.
 * Client модулиас export хийвэл server компонентод client reference болдог тул энд л үлдээнэ.
 */
const GRID_GAP = "gap-x-3 gap-y-8 md:gap-x-6 md:gap-y-12";

function ColumnsIcon({ count }: { count: Columns }) {
  return (
    <span aria-hidden className="flex gap-0.5">
      {Array.from({ length: count }, (_, i) => (
        <span key={i} className="h-3.5 w-1 bg-current" />
      ))}
    </span>
  );
}

/**
 * Үр дүнгийн хэсэг: дээд мөр (тоо, нэмэлт удирдлага) + барааны сүлжээ.
 * Картууд нь server-ээс бэлэн ирнэ — энд зөвхөн баганын төлөв л байна.
 * Шүүлтүүр солигдож байх хооронд сүлжээ бүдгэрнэ (FilterNavProvider-оос).
 */
export function ResultsGrid({
  count,
  start,
  end,
  chips,
  children,
}: {
  count: number;
  /** Дээд мөрний зүүн тал — ж. утасны шүүлтүүр товч */
  start?: ReactNode;
  /** Дээд мөрний баруун тал — ж. эрэмбэлэлт */
  end?: ReactNode;
  /** Идэвхтэй шүүлтүүрийн чипүүд — дээд мөр ба сүлжээний хооронд */
  chips?: ReactNode;
  /** Картууд; `count === 0` үед хоосон төлөв — сүлжээгүй шууд харагдана */
  children: ReactNode;
}) {
  const [columns, setColumns] = useState<Columns>(4);
  const isPending = useFilterTransition()?.isPending ?? false;

  return (
    <div>
      <div className="flex min-h-11 flex-wrap items-center justify-between gap-x-4 gap-y-3 border-b border-line pb-4">
        <div className="flex items-center gap-4">
          {start}
          <p className="text-sm text-muted" aria-live="polite">
            <span className="font-medium tabular-nums text-ink">{count}</span>{" "}
            {count === 1 ? "product" : "products"}
          </p>
        </div>

        <div className="flex items-center gap-4">
          {end}
          <div
            role="group"
            aria-label="Columns"
            className="hidden items-center gap-1 border-l border-line pl-4 xl:flex"
          >
            {([2, 3, 4] as Columns[]).map((n) => (
              <button
                key={n}
                type="button"
                aria-pressed={columns === n}
                aria-label={`${n} columns`}
                onClick={() => setColumns(n)}
                className={cn(
                  "flex size-8 items-center justify-center transition-colors duration-300",
                  columns === n ? "text-ink" : "text-line-strong hover:text-muted",
                )}
              >
                <ColumnsIcon count={n} />
              </button>
            ))}
          </div>
        </div>
      </div>

      {chips && <div className="mt-5 empty:hidden">{chips}</div>}

      <div
        aria-busy={isPending}
        className={cn("mt-8 transition-opacity duration-300", isPending && "pointer-events-none opacity-50")}
      >
        {count === 0 ? (
          children
        ) : (
          <div className={cn("grid", GRID_GAP, COLUMN_CLASS[columns])}>{children}</div>
        )}
      </div>
    </div>
  );
}
