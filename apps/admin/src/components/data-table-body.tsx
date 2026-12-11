"use client";

import type { KeyboardEvent } from "react";
import { FlexRender, type Row, type RowData } from "@tanstack/react-table";

import { cn } from "@/lib/cn";
import type { AdminTableFeatures } from "@/lib/table";

/**
 * Мөрүүд. Дарах боломжтой мөр гараас ч нээгдэнэ (Tab → Enter/Space) —
 * доторх товчны (устгах г.м.) Enter-ийг мөрийн үйлдэл гэж андуурахгүйн
 * тулд зөвхөн мөр өөрөө фокустай үед л ажиллана.
 */
export function DataTableBody<TData extends RowData>({
  rows,
  cellPad,
  rightAligned,
  numericFields,
  onRowClick,
}: {
  rows: Row<AdminTableFeatures, TData>[];
  cellPad: string;
  rightAligned: Set<string>;
  numericFields: string[];
  onRowClick?: (row: TData) => void;
}) {
  function handleKeyDown(event: KeyboardEvent<HTMLTableRowElement>, row: TData) {
    if (!onRowClick || event.target !== event.currentTarget) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onRowClick(row);
    }
  }

  return (
    <>
      {rows.map((row) => (
        <tr
          key={row.id}
          tabIndex={onRowClick ? 0 : undefined}
          onClick={onRowClick ? () => onRowClick(row.original) : undefined}
          onKeyDown={onRowClick ? (event) => handleKeyDown(event, row.original) : undefined}
          className={cn(
            "group/row transition-colors duration-[120ms]",
            // Эхний багана нь мөрийн таних тэмдэг — бусдаасаа тод
            "[&>td:first-child]:font-medium [&>td:first-child]:text-ink",
            // Сүүлийн мөрийн зураас хуудаслалтын дээд зураастай давхцахгүй
            "[&:last-child>td]:border-b-0",
            onRowClick
              ? "cursor-pointer hover:bg-canvas/70 focus-visible:-outline-offset-2 focus-visible:bg-canvas/70"
              : "hover:bg-canvas/40",
          )}
        >
          {row.getAllCells().map((cell) => (
            <td
              key={cell.id}
              className={cn(
                "border-b border-line-soft align-middle text-ink",
                cellPad,
                rightAligned.has(cell.column.id) && "text-right",
                numericFields.includes(cell.column.id) && "tabular-nums",
              )}
            >
              <FlexRender cell={cell} />
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}
