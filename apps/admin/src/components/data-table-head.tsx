"use client";

import type { ReactNode } from "react";
import { ArrowDown, ArrowUp, ChevronsUpDown } from "lucide-react";

import { cn } from "@/lib/cn";
import type { Sort } from "@/lib/types";

export type HeaderCell = {
  id: string;
  columnId: string;
  isPlaceholder: boolean;
  render: ReactNode;
};

/**
 * Наалдмал толгой мөр. Шошго нь ЭНГИЙН үсгээр, 12px — том үсэгтэй
 * зөөлөн хайрцаг нь кирилл дээр бүдүүлэг уншигддаг.
 */
export function DataTableHead({
  headers,
  sortableFields,
  rightAligned,
  sort,
  onToggleSort,
}: {
  headers: HeaderCell[];
  sortableFields: string[];
  rightAligned: Set<string>;
  sort?: Sort;
  onToggleSort: (columnId: string) => void;
}) {
  return (
    <thead className="sticky top-0 z-10">
      <tr>
        {headers.map((header) => {
          const sortable = sortableFields.includes(header.columnId);
          const active = sort?.fieldName === header.columnId;
          return (
            <th
              key={header.id}
              scope="col"
              className={cn(
                "whitespace-nowrap border-b border-line bg-canvas/70 px-4 py-2.5 align-middle backdrop-blur-sm",
                rightAligned.has(header.columnId) ? "text-right" : "text-left",
              )}
            >
              {header.isPlaceholder ? null : sortable ? (
                <button
                  type="button"
                  onClick={() => onToggleSort(header.columnId)}
                  className={cn(
                    "t-label group inline-flex items-center gap-1 rounded-[var(--radius-control)]",
                    "transition-colors duration-[160ms] ease-[var(--ease-out-soft)]",
                    active ? "!text-ink" : "hover:!text-ink",
                  )}
                >
                  {header.render}
                  {active ? (
                    sort?.sortType === "asc" ? (
                      <ArrowUp className="size-3 shrink-0" aria-hidden />
                    ) : (
                      <ArrowDown className="size-3 shrink-0" aria-hidden />
                    )
                  ) : (
                    <ChevronsUpDown
                      className="size-3 shrink-0 text-line-strong opacity-0 transition-opacity group-hover:opacity-100"
                      aria-hidden
                    />
                  )}
                  <span className="sr-only">— sort</span>
                </button>
              ) : (
                <span className="t-label">{header.render}</span>
              )}
            </th>
          );
        })}
      </tr>
    </thead>
  );
}
