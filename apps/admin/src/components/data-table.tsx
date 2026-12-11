"use client";

import type { ReactNode } from "react";
import { useTable, type RowData } from "@tanstack/react-table";
import type { LucideIcon } from "lucide-react";

import { DataTableBody } from "@/components/data-table-body";
import { DataTableHead } from "@/components/data-table-head";
import { DataTablePagination } from "@/components/data-table-pagination";
import {
  DENSITY_CELL,
  LoadingBar,
  SkeletonRows,
  TableError,
  type Density,
} from "@/components/data-table-states";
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
  /** Хэрэгслийн мөрөнд хайлтын хажууд суух шүүлтүүр (чип, огноо г.м.). */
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
 * хийдэг тул энд зөвхөн core row model ашиглана.
 *
 * Хэлбэр: хөвөх карт биш, ажлын талбайн доод хэсгийг бүхэлд нь эзлэх
 * нэг цагаан «хуудас» — хажуу болон доод ирмэг хүртэл сунана, зөвхөн дээд
 * талдаа нэг зураастай. Хэрэгслийн мөр нь хуудасны эхний зурвас, хуудаслалт
 * нь сүүлийн зурвас, дунд нь мөрүүд гүйнэ (толгой наалдмал). Ингэснээр
 * шүүлтүүр, мөр, хуудаслалт гурав нэг багаж болж уншигдана.
 * Эцэг `flex min-h-0 flex-1 flex-col` бол үлдсэн өндрийг яг дүүргэнэ.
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
  const hasRows = rows.length > 0;
  // Алдаа гарсан бол хуучин мөрүүдийг харуулахгүй — тэдгээр нь хуучирсан.
  const showError = !loading && Boolean(error);
  const showEmpty = !loading && !error && !hasRows;
  // Skeleton зөвхөн анхны ачаалалтад; дараа нь мөрүүд бүдгэрч байрандаа үлдэнэ.
  const initialLoading = loading && !hasRows;
  const refreshing = loading && hasRows;
  const cellPad = DENSITY_CELL[density];
  // Тоон багана болон үйлдлийн багана үргэлж баруун талдаа тэгшилнэ.
  const rightAligned = new Set([...numericFields, "actions"]);

  function toggleSort(columnId: string) {
    if (!onSortChange || !sortableFields.includes(columnId)) return;
    const nextType = sort?.fieldName === columnId && sort.sortType === "asc" ? "desc" : "asc";
    onSortChange({ fieldName: columnId, sortType: nextType });
  }

  return (
    <section
      aria-busy={loading || undefined}
      className={cn(
        // Эцгийн px/pb зайг сөрөг margin-аар идэж, хуудас гурван ирмэгт наалдана
        "-mx-4 -mb-4 flex min-h-0 flex-1 flex-col border-t border-line bg-surface sm:-mx-6",
      )}
    >
      <DataTableToolbar
        search={search}
        onSearchChange={onSearchChange}
        searchPlaceholder={searchPlaceholder}
        filters={filters}
        actions={toolbarActions}
      />

      <div className="relative flex min-h-0 flex-1 flex-col">
        {loading ? <LoadingBar /> : null}

        <div
          className={cn(
            "table-scroll flex min-h-0 flex-1 flex-col overflow-auto",
            // Эхний/сүүлийн багана ажлын талбайн ирмэгийн зайтай (px-4 / sm:px-6) тэгшилнэ
            "[&_td:first-child]:pl-4 [&_th:first-child]:pl-4 sm:[&_td:first-child]:pl-6 sm:[&_th:first-child]:pl-6",
            "[&_td:last-child]:pr-4 [&_th:last-child]:pr-4 sm:[&_td:last-child]:pr-6 sm:[&_th:last-child]:pr-6",
          )}
        >
          {/* Толгой хоосон/алдаатай үед ч үлдэнэ — шүүлтүүр солиход бүтэц үсрэхгүй */}
          <table className="w-full shrink-0 border-separate border-spacing-0">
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
            <tbody
              className={cn(
                "transition-opacity duration-200",
                refreshing && "pointer-events-none opacity-50",
              )}
            >
              {initialLoading ? (
                <SkeletonRows columnCount={columnCount} density={density} />
              ) : showError ? null : (
                <DataTableBody
                  rows={table.getRowModel().rows}
                  cellPad={cellPad}
                  rightAligned={rightAligned}
                  numericFields={numericFields}
                  onRowClick={onRowClick}
                />
              )}
            </tbody>
          </table>

          {showError || showEmpty ? (
            <div className="flex flex-1 items-center justify-center">
              {showError ? (
                <TableError message={error ?? ""} onRetry={onRetry} />
              ) : (
                <EmptyState
                  title={emptyTitle}
                  description={emptyDescription}
                  icon={emptyIcon}
                  action={emptyAction}
                />
              )}
            </div>
          ) : null}
        </div>
      </div>

      <DataTablePagination
        pageNo={pageNo}
        pageSize={pageSize}
        count={count}
        onPageChange={onPageChange}
        onPageSizeChange={onPageSizeChange}
        density={density}
        onDensityChange={changeDensity}
        loading={loading}
      />
    </section>
  );
}
