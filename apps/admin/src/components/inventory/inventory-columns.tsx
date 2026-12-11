"use client";

/* eslint-disable @next/next/no-img-element -- Зургийн домэйн тогтоогүй тул next/image-ийг одоохондоо ашиглахгүй. */

import { ImageOff } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { formatNumber } from "@/lib/format";
import type { AdminColumnDef } from "@/lib/table";

import { productImage, productName, resolveProduct, variantLabel, type Catalog } from "./catalog";
import type { InventoryRow } from "./types";

/** Available үлдэгдлийн сэрэмжлүүлэх түвшин. */
export const LOW_STOCK_THRESHOLD = 5;

function availableTone(available: number): string {
  if (available <= 0) return "text-accent";
  if (available <= LOW_STOCK_THRESHOLD) return "text-warning";
  return "text-ink";
}

export function availableHint(available: number): string | null {
  if (available <= 0) return "Out of stock";
  if (available <= LOW_STOCK_THRESHOLD) return "Running low";
  return null;
}

function ProductCell({ row, catalog }: { row: InventoryRow; catalog: Catalog }) {
  const variant = catalog.variantById.get(row.variantId) ?? row.variant ?? null;
  const product = resolveProduct(catalog, variant);
  const image = productImage(product, row.variantId);
  const name = productName(product);

  return (
    <div className="flex items-center gap-2.5">
      <span className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-md border border-line bg-canvas text-muted">
        {image ? (
          <img src={image} alt="" className="size-full object-cover" />
        ) : (
          <ImageOff className="size-4" aria-hidden />
        )}
      </span>
      <span className="min-w-0">
        <span className="block truncate font-medium text-ink">{name}</span>
        <span className="block truncate text-xs text-muted">{product?.slug ?? "—"}</span>
      </span>
    </div>
  );
}

export function inventoryColumns({
  catalog,
  canAdjust,
  onAdjust,
}: {
  catalog: Catalog;
  canAdjust: boolean;
  onAdjust: (row: InventoryRow) => void;
}): AdminColumnDef<InventoryRow>[] {
  const columns: AdminColumnDef<InventoryRow>[] = [
    {
      id: "product",
      header: "Product",
      cell: ({ row }) => <ProductCell row={row.original} catalog={catalog} />,
    },
    {
      id: "sku",
      header: "SKU",
      cell: ({ row }) => {
        const variant =
          catalog.variantById.get(row.original.variantId) ?? row.original.variant ?? null;
        return <span className="font-mono text-xs text-ink-soft">{variant?.sku ?? "—"}</span>;
      },
    },
    {
      id: "option",
      header: "Option",
      cell: ({ row }) => {
        const variant =
          catalog.variantById.get(row.original.variantId) ?? row.original.variant ?? null;
        return <span className="text-ink-soft">{variantLabel(variant)}</span>;
      },
    },
    {
      id: "warehouse",
      header: "Warehouse",
      cell: ({ row }) => (
        <span className="text-ink-soft">{row.original.warehouse?.name ?? "—"}</span>
      ),
    },
    {
      id: "quantity",
      header: "Total",
      cell: ({ row }) => (
        <span className="tabular-nums">{formatNumber(row.original.quantity)}</span>
      ),
    },
    {
      id: "reservedQuantity",
      header: "Reserved",
      cell: ({ row }) => (
        <span className="tabular-nums text-muted">
          {formatNumber(row.original.reservedQuantity)}
        </span>
      ),
    },
    {
      id: "availableQuantity",
      header: "Available",
      cell: ({ row }) => {
        const available = row.original.availableQuantity;
        const hint = availableHint(available);
        return (
          <span className="flex flex-col">
            <span className={cn("text-base font-semibold tabular-nums", availableTone(available))}>
              {formatNumber(available)}
            </span>
            {hint ? <span className="text-[11px] text-muted">{hint}</span> : null}
          </span>
        );
      },
    },
  ];

  if (canAdjust) {
    columns.push({
      id: "actions",
      header: "Actions",
      // Нягт хүснэгтэд үйлдэл зөвхөн тухайн мөр дээр очиход гарна
      cell: ({ row }) => (
        <Button
          className="row-actions"
          variant="secondary"
          size="sm"
          type="button"
          onClick={() => onAdjust(row.original)}
        >
          Adjust
        </Button>
      ),
    });
  }

  return columns;
}
