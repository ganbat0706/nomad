"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";

import { ConfirmDialog } from "@/components/confirm-dialog";
import { DataTable } from "@/components/data-table";
import { PageHeader } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { apiDelete, apiList, errorMessage } from "@/lib/api";
import type { AdminColumnDef } from "@/lib/table";
import type { Filter, Sort } from "@/lib/types";
import { toast } from "sonner";

import { InventoryTabs } from "./inventory-tabs";
import type { Warehouse } from "./types";
import { WarehouseFormDialog } from "./warehouse-form-dialog";

const SORTABLE = ["code", "name", "createdAt"];

export function WarehouseView({
  canCreate,
  canUpdate,
  canDelete,
}: {
  canCreate: boolean;
  canUpdate: boolean;
  canDelete: boolean;
}) {
  const [rows, setRows] = useState<Warehouse[]>([]);
  const [count, setCount] = useState(0);
  const [pageNo, setPageNo] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<Sort>({ fieldName: "code", sortType: "asc" });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [editing, setEditing] = useState<Warehouse | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [removing, setRemoving] = useState<Warehouse | null>(null);

  const reload = useCallback(() => setReloadKey((key) => key + 1), []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    const filter: Filter[] = search.trim()
      ? [{ fieldName: "name", value: search.trim(), operation: "like" }]
      : [];

    apiList<Warehouse>("warehouse", { filter, pageNo, pageSize, sort })
      .then((result) => {
        if (cancelled) return;
        setRows(result.rows);
        setCount(result.count);
      })
      .catch((cause: unknown) => {
        if (!cancelled) setError(errorMessage(cause));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [pageNo, pageSize, sort, search, reloadKey]);

  const openForm = useCallback((warehouse: Warehouse | null) => {
    setEditing(warehouse);
    setFormOpen(true);
  }, []);

  async function handleDelete() {
    if (!removing) return;
    try {
      const response = await apiDelete("warehouse", removing.id);
      toast.success(response.responseMsg || "Устгалаа");
      reload();
    } catch (cause) {
      toast.error(errorMessage(cause));
    } finally {
      setRemoving(null);
    }
  }

  const columns = useMemo<AdminColumnDef<Warehouse>[]>(() => {
    const base: AdminColumnDef<Warehouse>[] = [
      {
        id: "code",
        header: "Код",
        cell: ({ row }) => (
          <span className="font-mono text-xs text-ink-soft">{row.original.code}</span>
        ),
      },
      {
        id: "name",
        header: "Нэр",
        cell: ({ row }) => <span className="font-medium text-ink">{row.original.name}</span>,
      },
      {
        id: "address",
        header: "Хаяг",
        cell: ({ row }) => (
          <span className="block max-w-xs truncate text-ink-soft">
            {row.original.address || "—"}
          </span>
        ),
      },
      {
        id: "isDefault",
        header: "Анхдагч",
        cell: ({ row }) =>
          row.original.isDefault ? (
            <Badge tone="success">Анхдагч</Badge>
          ) : (
            <span className="text-muted">—</span>
          ),
      },
    ];

    if (canUpdate || canDelete) {
      base.push({
        id: "actions",
        header: "Үйлдэл",
        cell: ({ row }) => (
          <div className="flex items-center gap-1.5">
            {canUpdate ? (
              <Button
                variant="secondary"
                size="icon"
                type="button"
                aria-label={`${row.original.name} агуулахыг засах`}
                onClick={() => openForm(row.original)}
              >
                <Pencil className="size-4" aria-hidden />
              </Button>
            ) : null}
            {canDelete && !row.original.isDefault ? (
              <Button
                variant="secondary"
                size="icon"
                type="button"
                aria-label={`${row.original.name} агуулахыг устгах`}
                onClick={() => setRemoving(row.original)}
              >
                <Trash2 className="size-4 text-accent" aria-hidden />
              </Button>
            ) : null}
          </div>
        ),
      });
    }

    return base;
  }, [canUpdate, canDelete, openForm]);

  return (
    <>
      <PageHeader
        title="Агуулах"
        description="Бараа хадгалагдах байрлалууд. Анхдагч агуулахаас дэлгүүр борлуулна."
        actions={
          canCreate ? (
            <Button type="button" size="sm" onClick={() => openForm(null)}>
              <Plus className="size-4" aria-hidden />
              Агуулах нэмэх
            </Button>
          ) : null
        }
        tabs={<InventoryTabs showWarehouses />}
      />

      <DataTable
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
        sortableFields={SORTABLE}
        sort={sort}
        onSortChange={setSort}
        search={search}
        onSearchChange={(value) => {
          setSearch(value);
          setPageNo(1);
        }}
        searchPlaceholder="Агуулахын нэрээр хайх..."
        loading={loading}
        error={error}
        onRetry={reload}
        getRowId={(row) => row.id}
        emptyTitle="Агуулах хараахан үүсээгүй"
        emptyDescription={
          canCreate
            ? "«Агуулах нэмэх» товчоор эхний агуулахаа үүсгэж, нэгийг нь анхдагч болгоно уу."
            : "Агуулах үүсгэх эрх танд байхгүй байна."
        }
      />

      <WarehouseFormDialog
        open={formOpen}
        warehouse={editing}
        onClose={() => setFormOpen(false)}
        onSaved={reload}
      />

      <ConfirmDialog
        open={Boolean(removing)}
        onClose={() => setRemoving(null)}
        onConfirm={handleDelete}
        title="Агуулахыг устгах уу?"
        description={`«${removing?.name ?? ""}» агуулахыг устгана. Үлдэгдэлтэй агуулахыг систем устгахгүй.`}
      />
    </>
  );
}
