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
 * Наалдмал толгой мөр. Хүснэгт `border-separate` тул хүрээ нь `th` дээр
 * өөр дээр нь байна — `border-collapse` үед гүйлгэхэд наалдмал толгойн
 * доод зураас алга болдог. Шошго нь энгийн үсгээр, 12px: том үсэг, tracking
 * нь нягт хүснэгтэд чимээ болдог.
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
          const ascending = active && sort?.sortType === "asc";
          const right = rightAligned.has(header.columnId);
          return (
            <th
              key={header.id}
              scope="col"
              aria-sort={
                sortable ? (active ? (ascending ? "ascending" : "descending") : "none") : undefined
              }
              className={cn(
                "t-label whitespace-nowrap border-b border-line-strong bg-surface px-4 py-2.5 align-middle",
                right ? "text-right" : "text-left",
              )}
            >
              {header.isPlaceholder ? null : sortable ? (
                <button
                  type="button"
                  onClick={() => onToggleSort(header.columnId)}
                  className={cn(
                    // Сөрөг margin: товч нь нүдний зайг идэхгүй, гэхдээ дарах талбай томорно
                    "group -mx-1.5 -my-0.5 inline-flex max-w-full items-center gap-1 rounded-[var(--radius-control)] px-1.5 py-0.5",
                    "transition-colors duration-[160ms] ease-[var(--ease-out-soft)] hover:bg-canvas hover:text-ink",
                    right && "flex-row-reverse",
                    active ? "text-ink" : "text-muted",
                  )}
                >
                  <span className="truncate">{header.render}</span>
                  {active ? (
                    ascending ? (
                      <ArrowUp className="size-3 shrink-0" aria-hidden />
                    ) : (
                      <ArrowDown className="size-3 shrink-0" aria-hidden />
                    )
                  ) : (
                    <ChevronsUpDown
                      className="size-3 shrink-0 text-muted-soft opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
                      aria-hidden
                    />
                  )}
                  <span className="sr-only">
                    {active ? (ascending ? ", sorted ascending" : ", sorted descending") : ", sortable"}
                  </span>
                </button>
              ) : (
                <span className="truncate">{header.render}</span>
              )}
            </th>
          );
        })}
      </tr>
    </thead>
  );
}
