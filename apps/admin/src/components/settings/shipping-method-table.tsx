"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

import type { ShippingMethod } from "@/app/(dashboard)/settings/_lib/settings";
import { ShippingMethodDialog } from "@/components/settings/shipping-method-dialog";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { DataTable } from "@/components/data-table";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { apiDelete, apiList, errorMessage } from "@/lib/api";
import { formatPrice } from "@/lib/format";
import { hasPermission } from "@/lib/permissions";
import { adminColumnHelper } from "@/lib/table";
import type { Sort } from "@/lib/types";

const DEFAULT_SORT: Sort = { fieldName: "sortOrder", sortType: "asc" };

/**
 * Хүргэлтийн аргууд. Backend-ийн seed-д `shippingMethod.create|delete`
 * эрх байхгүй тул нэмэх, устгах нь `shippingMethod.update`-аар хамгаалагдсан.
 */
export function ShippingMethodTable({ permissions }: { permissions: string[] }) {
  const canUpdate = hasPermission(permissions, "shippingMethod.update");

  const [rows, setRows] = useState<ShippingMethod[]>([]);
  const [count, setCount] = useState(0);
  const [pageNo, setPageNo] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [sort, setSort] = useState<Sort>(DEFAULT_SORT);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [editing, setEditing] = useState<ShippingMethod | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [removing, setRemoving] = useState<ShippingMethod | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await apiList<ShippingMethod>("shipping/method", {
        pageNo,
        pageSize,
        sort,
        filter: search.trim()
          ? [{ fieldName: "name", operation: "like", value: search.trim() }]
          : [],
      });
      setRows(result.rows);
      setCount(result.count);
    } catch (caught) {
      setError(errorMessage(caught));
      setRows([]);
      setCount(0);
    } finally {
      setLoading(false);
    }
  }, [pageNo, pageSize, sort, search]);

  useEffect(() => {
    void load();
  }, [load]);

  async function handleDelete() {
    if (!removing) return;
    try {
      const response = await apiDelete("shipping/method", removing.id);
      toast.success(response.responseMsg);
      setRemoving(null);
      await load();
    } catch (caught) {
      toast.error(errorMessage(caught));
    }
  }

  const columns = useMemo(() => {
    const helper = adminColumnHelper<ShippingMethod>();
    return helper.columns([
      helper.accessor("code", {
        header: "Код",
        cell: (info) => <span className="font-mono text-xs">{info.getValue()}</span>,
      }),
      helper.accessor("name", { header: "Нэр" }),
      helper.accessor("price", {
        header: "Үнэ",
        cell: (info) => (
          <span className="whitespace-nowrap">{formatPrice(info.getValue())}</span>
        ),
      }),
      helper.accessor("freeAbove", {
        header: "Үнэгүй болох дүн",
        cell: (info) => (
          <span className="whitespace-nowrap text-muted">
            {info.getValue() > 0 ? formatPrice(info.getValue()) : "Үнэгүй болохгүй"}
          </span>
        ),
      }),
      helper.accessor("estimatedDays", {
        header: "Хугацаа",
        cell: (info) => (
          <span className="whitespace-nowrap">
            {info.getValue() > 0 ? `${info.getValue()} хоног` : "Тухайн өдөртөө"}
          </span>
        ),
      }),
      helper.accessor("isDisabled", {
        header: "Төлөв",
        cell: (info) => <StatusBadge status={!info.getValue()} />,
      }),
      helper.display({
        id: "actions",
        header: "",
        cell: ({ row }) => (
          <div className="flex justify-end gap-1">
            {canUpdate ? (
              <>
                <Button
                  variant="ghost"
                  size="icon"
                  type="button"
                  aria-label="Засах"
                  onClick={() => {
                    setEditing(row.original);
                    setDialogOpen(true);
                  }}
                >
                  <Pencil className="size-4" aria-hidden />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  type="button"
                  aria-label="Устгах"
                  onClick={() => setRemoving(row.original)}
                >
                  <Trash2 className="size-4 text-accent" aria-hidden />
                </Button>
              </>
            ) : null}
          </div>
        ),
      }),
    ]);
  }, [canUpdate]);

  return (
    <>
      <DataTable
        toolbarActions={
          canUpdate ? (
            <Button
              type="button"
              size="sm"
              onClick={() => {
                setEditing(null);
                setDialogOpen(true);
              }}
            >
              <Plus className="size-4" aria-hidden />
              Хүргэлтийн арга нэмэх
            </Button>
          ) : null
        }
        columns={columns}
        rows={rows}
        count={count}
        pageNo={pageNo}
        pageSize={pageSize}
        onPageChange={setPageNo}
        onPageSizeChange={(size) => {
          setPageSize(size);
          setPageNo(1);
        }}
        numericFields={["price", "freeAbove", "estimatedDays", "sortOrder"]}
        sortableFields={["code", "name", "price", "sortOrder"]}
        sort={sort}
        onSortChange={(next) => {
          setSort(next);
          setPageNo(1);
        }}
        search={search}
        onSearchChange={(value) => {
          setSearch(value);
          setPageNo(1);
        }}
        searchPlaceholder="Нэрээр хайх..."
        loading={loading}
        error={error}
        onRetry={() => void load()}
        emptyTitle="Хүргэлтийн арга алга"
        emptyDescription={
          canUpdate
            ? "“Хүргэлтийн арга нэмэх” товчоор энгийн болон шуурхай хүргэлтээ тохируулна уу."
            : "Одоогоор бүртгэгдсэн хүргэлтийн арга байхгүй байна."
        }
        getRowId={(row) => row.id}
      />

      <ShippingMethodDialog
        open={dialogOpen}
        method={editing}
        onClose={() => setDialogOpen(false)}
        onSaved={() => {
          setDialogOpen(false);
          void load();
        }}
      />

      <ConfirmDialog
        open={Boolean(removing)}
        onClose={() => setRemoving(null)}
        onConfirm={handleDelete}
        title="Хүргэлтийн арга устгах"
        description={`“${removing?.name}” аргыг устгах уу? Үйлдлийг буцаах боломжгүй.`}
      />
    </>
  );
}
