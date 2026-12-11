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
      toast.success(response.responseMsg || "Deleted");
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
        header: "Code",
        cell: ({ row }) => (
          <span className="font-mono text-xs text-ink-soft">{row.original.code}</span>
        ),
      },
      {
        id: "name",
        header: "Name",
        cell: ({ row }) => <span className="font-medium text-ink">{row.original.name}</span>,
      },
      {
        id: "address",
        header: "Address",
        cell: ({ row }) => (
          <span className="block max-w-xs truncate text-ink-soft">
            {row.original.address || "—"}
          </span>
        ),
      },
      {
        id: "isDefault",
        header: "Default",
        cell: ({ row }) =>
          row.original.isDefault ? (
            <Badge tone="success" dot>
                Default
              </Badge>
          ) : (
            <span className="text-muted">—</span>
          ),
      },
    ];

    if (canUpdate || canDelete) {
      base.push({
        id: "actions",
        header: "Actions",
        cell: ({ row }) => (
          <div className="row-actions flex items-center justify-end gap-1.5">
            {canUpdate ? (
              <Button
                variant="secondary"
                size="icon"
                type="button"
                aria-label={`Edit warehouse ${row.original.name}`}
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
                aria-label={`Delete warehouse ${row.original.name}`}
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
        title="Warehouses"
        count={count || undefined}
        description="Locations where stock is held. The storefront sells from the default warehouse."
        actions={
          canCreate ? (
            <Button type="button" size="sm" onClick={() => openForm(null)}>
              <Plus className="size-4" aria-hidden />
              Add warehouse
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
        searchPlaceholder="Search by warehouse name..."
        loading={loading}
        error={error}
        onRetry={reload}
        getRowId={(row) => row.id}
        emptyTitle="No warehouses yet"
        emptyDescription={
          canCreate
            ? "Use “Add warehouse” to create your first location and mark one as the default."
            : "You do not have permission to create warehouses."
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
        title="Delete this warehouse?"
        description={`This deletes the warehouse “${removing?.name ?? ""}”. A warehouse that still holds stock cannot be deleted.`}
      />
    </>
  );
}
