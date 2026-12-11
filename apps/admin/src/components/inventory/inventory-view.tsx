"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { PackagePlus, Warehouse as WarehouseIcon } from "lucide-react";

import { DataTable } from "@/components/data-table";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { apiList, errorMessage } from "@/lib/api";
import type { Filter, Sort } from "@/lib/types";

import { AdjustDialog } from "./adjust-dialog";
import { EMPTY_CATALOG, fetchCatalog, type Catalog } from "./catalog";
import { inventoryColumns, LOW_STOCK_THRESHOLD } from "./inventory-columns";
import { InventoryTabs } from "./inventory-tabs";
import type { InventoryRow, Warehouse } from "./types";

const SORTABLE = ["quantity", "reservedQuantity", "createdAt"];

type InventoryResult = {
  key: string;
  warehouses: Warehouse[];
  rows: InventoryRow[];
  count: number;
};

export function InventoryView({
  canAdjust,
  canViewWarehouses,
}: {
  canAdjust: boolean;
  canViewWarehouses: boolean;
}) {
  const [catalog, setCatalog] = useState<Catalog>(EMPTY_CATALOG);
  const [pageNo, setPageNo] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [warehouseId, setWarehouseId] = useState("");
  const [sort, setSort] = useState<Sort>({ fieldName: "quantity", sortType: "asc" });
  const [reloadKey, setReloadKey] = useState(0);
  const [result, setResult] = useState<InventoryResult | null>(null);
  const [failure, setFailure] = useState<{ key: string; message: string } | null>(null);
  const [adjustRow, setAdjustRow] = useState<InventoryRow | null>(null);
  const [adjustOpen, setAdjustOpen] = useState(false);

  const reload = useCallback(() => setReloadKey((key) => key + 1), []);

  // Хүсэлтийн түлхүүр. Ачаалж буй төлөвийг эндээс гаргаж авна — ингэснээр
  // effect дотор setState дуудаж, нэмэлт render үүсгэхгүй.
  const queryKey = JSON.stringify({ pageNo, pageSize, sort, warehouseId, reloadKey });
  const loading = result?.key !== queryKey && failure?.key !== queryKey;
  const error = failure?.key === queryKey ? failure.message : null;
  const rows = result?.rows ?? [];
  const count = result?.count ?? 0;
  const warehouses = result?.warehouses ?? [];

  // Барааны нэр, зураг нь өөр хүснэгтэд байдаг тул каталогийг нэг л удаа
  // ачаална. Permissions дутсан (product.list) бол хүснэгт SKU-гаараа ажиллана.
  useEffect(() => {
    let cancelled = false;
    fetchCatalog()
      .then((result) => {
        if (!cancelled) setCatalog(result);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    const filter: Filter[] = warehouseId
      ? [{ fieldName: "warehouseId", value: warehouseId, operation: "=" }]
      : [];

    Promise.all([
      apiList<Warehouse>("warehouse", {
        pageSize: 0,
        sort: { fieldName: "code", sortType: "asc" },
      }),
      apiList<InventoryRow>("inventory", { filter, pageNo, pageSize, sort }),
    ])
      .then(([warehouseResult, inventoryResult]) => {
        if (cancelled) return;
        setResult({
          key: queryKey,
          warehouses: warehouseResult.rows,
          rows: inventoryResult.rows,
          count: inventoryResult.count,
        });
      })
      .catch((cause: unknown) => {
        if (!cancelled) setFailure({ key: queryKey, message: errorMessage(cause) });
      });

    return () => {
      cancelled = true;
    };
  }, [queryKey, pageNo, pageSize, sort, warehouseId, reloadKey]);

  const openAdjust = useCallback((row: InventoryRow | null) => {
    setAdjustRow(row);
    setAdjustOpen(true);
  }, []);

  const columns = useMemo(
    () => inventoryColumns({ catalog, canAdjust, onAdjust: (row) => openAdjust(row) }),
    [catalog, canAdjust, openAdjust],
  );

  const lowStock = rows.filter((row) => row.availableQuantity <= LOW_STOCK_THRESHOLD).length;
  const noWarehouse = !loading && !error && warehouses.length === 0;

  return (
    <>
      <PageHeader
        title="Inventory"
        count={noWarehouse ? undefined : count || undefined}
        description={
          noWarehouse
            ? "Create a warehouse before recording stock."
            : "Stock on hand per variant and warehouse."
        }
        actions={
          <>
            {/* Дуусаж буй барааны тоо — тайлбар биш, анхаарал татах тэмдэглэгээ */}
            {!noWarehouse && lowStock > 0 ? (
              <Badge tone="warning" dot>
                {lowStock} running low
              </Badge>
            ) : null}
            {canAdjust && warehouses.length > 0 ? (
              <Button type="button" size="sm" onClick={() => openAdjust(null)}>
                <PackagePlus className="size-4" aria-hidden />
                Add stock
              </Button>
            ) : null}
          </>
        }
        tabs={<InventoryTabs showWarehouses={canViewWarehouses} />}
      />

      {noWarehouse ? (
        <div className="panel">
          <EmptyState
            icon={WarehouseIcon}
            title="No warehouses yet"
            description="Stock cannot be recorded without saying where it is held. Create your first warehouse."
            action={
              canViewWarehouses ? (
                <ButtonLink href="/inventory/warehouses" size="sm">
                  Add warehouse
                </ButtonLink>
              ) : undefined
            }
          />
        </div>
      ) : (
        <DataTable
          toolbarActions={
            warehouses.length > 1 ? (
              <label className="flex items-center gap-1.5 text-xs text-muted">
                <span className="hidden sm:inline">Warehouse</span>
                <Select
                  id="inventory-warehouse-filter"
                  aria-label="Filter by warehouse"
                  className="h-8 w-44 text-xs"
                  value={warehouseId}
                  onChange={(event) => {
                    setWarehouseId(event.target.value);
                    setPageNo(1);
                  }}
                >
                  <option value="">All warehouses</option>
                  {warehouses.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name} ({item.code})
                    </option>
                  ))}
                </Select>
              </label>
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
          numericFields={["quantity", "reservedQuantity", "availableQuantity"]}
          sortableFields={SORTABLE}
          sort={sort}
          onSortChange={setSort}
          loading={loading}
          error={error}
          onRetry={reload}
          getRowId={(row) => row.id}
          emptyTitle="No stock recorded yet"
          emptyDescription={
            canAdjust
              ? "Use “Add stock” to pick a variant and record your first intake."
              : "You do not have permission to record stock."
          }
        />
      )}

      <AdjustDialog
        open={adjustOpen}
        row={adjustRow}
        warehouses={warehouses}
        catalog={catalog}
        onClose={() => setAdjustOpen(false)}
        onSaved={reload}
      />
    </>
  );
}
