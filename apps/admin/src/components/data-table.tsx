"use client";

import type { ReactNode } from "react";
import { useTable, type RowData } from "@tanstack/react-table";
import type { LucideIcon } from "lucide-react";

import {
  DENSITY_CELL,
  SkeletonRows,
  TableError,
  type Density,
} from "@/components/data-table-states";
import { DataTableHead } from "@/components/data-table-head";
import { DataTablePagination } from "@/components/data-table-pagination";
import { DataTableToolbar } from "@/components/data-table-toolbar";
import { EmptyState } from "@/components/empty-state";
import { cn } from "@/lib/cn";
import { adminTableFeatures, type AdminColumnDef } from "@/lib/table";
import { usePersistedValue } from "@/lib/use-persisted-value";
import type { Sort } from "@/lib/types";

const DENSITY_KEY = "redline-admin:table-density";
const DENSITY_VALUES = ["compact", "comfortable"] as const;

export type DataTableProps<TData extends RowData> = {
  columns: AdminColumnDef<TData>[];
  rows: TData[];
  count: number;
  pageNo: number;
  pageSize: number;
  onPageChange: (pageNo: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
  /** Эрэмбэлэх боломжтой баганын id-ууд (backend-ийн fieldName, camelCase). */
  sortableFields?: string[];
  sort?: Sort;
  onSortChange?: (sort: Sort) => void;
  search?: string;
  onSearchChange?: (value: string) => void;
  searchPlaceholder?: string;
  /** Хэрэгслийн мөрний баруун талд суух товч (жишээ нь «... нэмэх»). */
  toolbarActions?: ReactNode;
  /** Хүснэгтийн дээд талд, нэг картын дотор суух шүүлтүүрийн мөр. */
  filters?: ReactNode;
  /** Баруун тийш тэгшлэх багануудын id (тоо, үнэ, тоо ширхэг). */
  numericFields?: string[];
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyIcon?: LucideIcon;
  /** Хоосон төлөвийн зөвлөмжит товч — хоосон дэлгэц гацаахгүйн тулд. */
  emptyAction?: ReactNode;
  onRowClick?: (row: TData) => void;
  getRowId?: (row: TData) => string;
};

/**
 * Жагсаалтын нийтлэг хүснэгт. Шүүлт, эрэмбэ, хуудаслалтыг бүгдийг backend
 * хийдэг тул энд зөвхөн core row model ашиглана. Ачаалж буй / хоосон /
 * алдаатай гурван төлөвийг үргэлж харуулна.
 */
export function DataTable<TData extends RowData>({
  columns,
  rows,
  count,
  pageNo,
  pageSize,
  onPageChange,
  onPageSizeChange,
  sortableFields = [],
  sort,
  onSortChange,
  search,
  onSearchChange,
  searchPlaceholder,
  toolbarActions,
  filters,
  numericFields = [],
  loading = false,
  error = null,
  onRetry,
  emptyTitle,
  emptyDescription,
  emptyIcon,
  emptyAction,
  onRowClick,
  getRowId,
}: DataTableProps<TData>) {
  const table = useTable({
    features: adminTableFeatures,
    columns,
    data: rows,
    ...(getRowId ? { getRowId: (row: TData) => getRowId(row) } : {}),
  });

  // Мөрийн нягт нь хүснэгт бүрт нэг сонголт — браузерт хадгалагдана.
  const [density, changeDensity] = usePersistedValue<Density>(
    DENSITY_KEY,
    "compact",
    DENSITY_VALUES,
  );

  const columnCount = table.getAllFlatColumns().length || 1;
  const hasToolbar = Boolean(onSearchChange || toolbarActions);
  // Ачаалж байх үед skeleton мөрүүд хүснэгтийн бүтцийг барина.
  const showStates = !loading && (Boolean(error) || rows.length === 0);
  const cellPad = DENSITY_CELL[density];
  // Qtyн багана болон үйлдлийн багана үргэлж баруун талдаа тэгшилнэ.
  const rightAligned = new Set([...numericFields, "actions"]);

  function toggleSort(columnId: string) {
    if (!onSortChange || !sortableFields.includes(columnId)) return;
    const nextType = sort?.fieldName === columnId && sort.sortType === "asc" ? "desc" : "asc";
    onSortChange({ fieldName: columnId, sortType: nextType });
  }

  return (
    // Хүснэгт нь хөвж буй карт биш, хуудасны нэг хэсэг: шүүлтүүр/хайлт нь
    // дэвсгэр дээр чөлөөтэй суугаад, мөрүүд нь ажлын талбайн ирмэг хүртэл
    // сунасан цагаан зурвас дотор байна. Эцэг нь `flex min-h-0 flex-1 flex-col`
    // бол үлдсэн өндрийг яг дүүргэнэ.
    <div className="flex min-h-0 flex-1 flex-col">
      {filters || hasToolbar ? (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 pb-3">
          {filters}
          <DataTableToolbar
            search={search}
            onSearchChange={onSearchChange}
            searchPlaceholder={searchPlaceholder}
          >
            {toolbarActions}
          </DataTableToolbar>
        </div>
      ) : null}

      {/* Мөр байхгүй үед хүснэгт зурахгүй — эс бөгөөс утсан дээр хоосон
          төлөв хэвтээ гүйлгээний цаана үлддэг. */}
      {showStates ? (
        <div className="-mx-4 flex min-h-0 flex-1 items-center justify-center border-y border-line bg-surface sm:-mx-6">
          {error ? (
            <TableError message={error} onRetry={onRetry} />
          ) : (
            <EmptyState
              title={emptyTitle}
              description={emptyDescription}
              icon={emptyIcon}
              action={emptyAction}
            />
          )}
        </div>
      ) : (
        <div
          className={cn(
            // Ажлын талбайн хажуугийн зайг таслаж бүтэн өргөнөөр сунана —
            // ингэснээр хүснэгт хөвж буй цонх биш, хуудасны хэсэг болж харагдана.
            "-mx-4 min-h-0 flex-1 overflow-auto border-y border-line bg-surface sm:-mx-6",
            // Эхний/сүүлийн баганыг хуудасны ирмэгийн зайтай тэгшилнэ
            "[&_td:first-child]:pl-4 [&_th:first-child]:pl-4 sm:[&_td:first-child]:pl-6 sm:[&_th:first-child]:pl-6",
            "[&_td:last-child]:pr-4 [&_th:last-child]:pr-4 sm:[&_td:last-child]:pr-6 sm:[&_th:last-child]:pr-6",
            // Эхний багана нь мөрийн таних тэмдэг — илүү тод
            "[&_tbody_td:first-child]:font-medium [&_tbody_td:first-child]:text-ink",
            "table-scroll",
          )}
        >
          <table className="w-full border-collapse">
            {table.getHeaderGroups().map((group) => (
              <DataTableHead
                key={group.id}
                headers={group.headers.map((header) => ({
                  id: header.id,
                  columnId: header.column.id,
                  isPlaceholder: header.isPlaceholder,
                  render: <table.FlexRender header={header} />,
                }))}
                sortableFields={sortableFields}
                rightAligned={rightAligned}
                sort={sort}
                onToggleSort={toggleSort}
              />
            ))}
            <tbody>
              {loading ? (
                <SkeletonRows columnCount={columnCount} density={density} />
              ) : (
                table.getRowModel().rows.map((row) => (
                  <tr
                    key={row.id}
                    onClick={onRowClick ? () => onRowClick(row.original) : undefined}
                    className={cn(
                      "border-b border-line-soft transition-colors duration-[120ms] last:border-0",
                      onRowClick ? "cursor-pointer hover:bg-canvas" : "hover:bg-canvas/60",
                    )}
                  >
                    {row.getAllCells().map((cell) => (
                      <td
                        key={cell.id}
                        className={cn(
                          "align-middle text-ink",
                          cellPad,
                          rightAligned.has(cell.column.id) && "text-right",
                          numericFields.includes(cell.column.id) && "tabular-nums",
                        )}
                      >
                        <table.FlexRender cell={cell} />
                      </td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Хуудаслалт цагаан зурвасын гадна, доод ирмэгт наалдана */}
      <DataTablePagination
        pageNo={pageNo}
        pageSize={pageSize}
        count={count}
        onPageChange={onPageChange}
        onPageSizeChange={onPageSizeChange}
        density={density}
        onDensityChange={changeDensity}
        disabled={loading}
      />
    </div>
  );
}
