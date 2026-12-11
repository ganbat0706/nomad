"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ImageOff, Package, Pencil, Plus, Trash } from "lucide-react";
import { toast } from "sonner";

import { ConfirmDialog } from "@/components/confirm-dialog";
import { DataTable } from "@/components/data-table";
import { StatusBadge } from "@/components/status-badge";
import { FilterChips } from "@/components/filter-chips";
import { Button, ButtonLink } from "@/components/ui/button";
import { apiDelete, errorMessage } from "@/lib/api";
import { formatNumber, formatPrice } from "@/lib/format";
import { adminColumnHelper, type AdminColumnDef } from "@/lib/table";
import type { Sort } from "@/lib/types";

import { SORTABLE_FIELDS, type ProductListParams } from "./list-params";
import { productName, type Product } from "./types";

type ProductsTableProps = {
  rows: Product[];
  count: number;
  variantCounts: Record<string, number>;
  categoryNames: Record<string, string>;
  params: ProductListParams;
  error: string | null;
  canCreate: boolean;
  canUpdate: boolean;
  canDelete: boolean;
};

const columnHelper = adminColumnHelper<Product>();

/** Жагсаалтын хүснэгт. Хайлт/хуудаслалт/эрэмбэ URL-ээр дамжиж сервер талд хийгдэнэ. */
export function ProductsTable({
  rows,
  count,
  variantCounts,
  categoryNames,
  params,
  error,
  canCreate,
  canUpdate,
  canDelete,
}: ProductsTableProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [target, setTarget] = useState<Product | null>(null);

  function navigate(
    next: Partial<Record<"page" | "size" | "q" | "sort" | "dir" | "status", string>>,
  ) {
    const query = new URLSearchParams({
      page: String(params.pageNo),
      size: String(params.pageSize),
      sort: params.sort.fieldName,
      dir: params.sort.sortType,
      ...(params.search ? { q: params.search } : {}),
      ...(params.status ? { status: params.status } : {}),
      ...next,
    });
    if (!query.get("q")) query.delete("q");
    if (!query.get("status")) query.delete("status");
    startTransition(() => router.push(`/products?${query.toString()}`));
  }

  async function handleDelete() {
    if (!target) return;
    try {
      const response = await apiDelete("product", target.id);
      toast.success(response.responseMsg || "Product deleted");
      setTarget(null);
      startTransition(() => router.refresh());
    } catch (deleteError) {
      // Захиалгад орсон бараа устдаггүй — backend-ийн мессеж шууд харагдана.
      toast.error(errorMessage(deleteError));
    }
  }

  const columns = useMemo<AdminColumnDef<Product>[]>(
    () => [
      columnHelper.display({
        id: "image",
        header: "Image",
        cell: ({ row }) => <Thumbnail product={row.original} />,
      }),
      columnHelper.display({
        id: "name",
        header: "Name",
        cell: ({ row }) => (
          <span className="block max-w-56 truncate font-medium text-ink">
            {productName(row.original)}
          </span>
        ),
      }),
      // Эрэмбэлэхэд баганын id нь backend-ийн fieldName болж явдаг тул
      // id-г camelCase талбарын нэрээр яг таарууллаа.
      columnHelper.display({
        id: "slug",
        header: "Slug",
        cell: ({ row }) => (
          <span className="whitespace-nowrap font-mono text-xs text-muted">
            {row.original.slug}
          </span>
        ),
      }),
      columnHelper.display({
        id: "category",
        header: "Category",
        cell: ({ row }) => {
          const id = row.original.categoryId;
          const label = id ? (categoryNames[id] ?? row.original.category?.slug) : null;
          return <span className="text-sm text-ink-soft">{label ?? "—"}</span>;
        },
      }),
      columnHelper.display({
        id: "status",
        header: "Status",
        cell: ({ row }) => <StatusBadge status={row.original.status} />,
      }),
      columnHelper.display({
        id: "basePrice",
        header: "Starting price",
        cell: ({ row }) => (
          <span className="tabular-nums">{formatPrice(row.original.basePrice)}</span>
        ),
      }),
      columnHelper.display({
        id: "variants",
        header: "Variants",
        cell: ({ row }) => (
          <span className="tabular-nums text-ink-soft">
            {formatNumber(variantCounts[row.original.id] ?? 0)}
          </span>
        ),
      }),
      columnHelper.display({
        id: "actions",
        header: "Actions",
        cell: ({ row }) => (
          <div
            className="row-actions flex items-center justify-end gap-1"
            onClick={(event) => event.stopPropagation()}
          >
            {canUpdate ? (
              <ButtonLink
                href={`/products/${row.original.id}`}
                variant="ghost"
                size="icon"
                aria-label={`${productName(row.original)} — edit`}
              >
                <Pencil className="size-4" aria-hidden />
              </ButtonLink>
            ) : null}
            {canDelete ? (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={`${productName(row.original)} — delete`}
                onClick={() => setTarget(row.original)}
              >
                <Trash className="size-4 text-accent" aria-hidden />
              </Button>
            ) : null}
          </div>
        ),
      }),
    ],
    [canDelete, canUpdate, categoryNames, variantCounts],
  );

  return (
    <>
      <DataTable
        filters={
          <FilterChips
            label="Filter by status"
            value={params.status}
            onChange={(status) => navigate({ status, page: "1" })}
            options={[
              { value: "", label: "All" },
              { value: "active", label: "Active" },
              { value: "draft", label: "Draft" },
              { value: "archived", label: "Archived" },
            ]}
          />
        }
        columns={columns}
        rows={rows}
        count={count}
        pageNo={params.pageNo}
        pageSize={params.pageSize}
        onPageChange={(pageNo) => navigate({ page: String(pageNo) })}
        onPageSizeChange={(pageSize) => navigate({ page: "1", size: String(pageSize) })}
        numericFields={["basePrice", "variants"]}
        sortableFields={SORTABLE_FIELDS}
        sort={params.sort}
        onSortChange={(sort: Sort) =>
          navigate({ page: "1", sort: sort.fieldName, dir: sort.sortType })
        }
        search={params.search}
        onSearchChange={(value) => navigate({ page: "1", q: value })}
        searchPlaceholder="Search by slug..."
        loading={pending}
        error={error}
        onRetry={() => startTransition(() => router.refresh())}
        emptyTitle={params.search ? "No products match your search" : "No products yet"}
        emptyDescription={
          params.search
            ? "Try a different slug or clear the search."
            : "Add your first product to start the store catalog."
        }
        emptyIcon={Package}
        emptyAction={
          canCreate && !params.search ? (
            <ButtonLink href="/products/new" size="sm">
              <Plus className="size-4" aria-hidden />
              New product
            </ButtonLink>
          ) : undefined
        }
        onRowClick={canUpdate ? (row) => router.push(`/products/${row.id}`) : undefined}
        getRowId={(row) => row.id}
      />

      <ConfirmDialog
        open={target !== null}
        onClose={() => setTarget(null)}
        onConfirm={handleDelete}
        title="Delete this product?"
        description={
          target
            ? `This deletes the product “${productName(target)}”. Products already in an order cannot be deleted — set their status to “Archived” instead.`
            : undefined
        }
        confirmLabel="Delete"
      />
    </>
  );
}

/** Эхний зураг (backend sortOrder-оор эрэмбэлж өгдөг). */
function Thumbnail({ product }: { product: Product }) {
  const image = product.images?.[0];
  if (!image?.url) {
    return (
      <span className="flex size-10 items-center justify-center rounded-md bg-canvas text-muted">
        <ImageOff className="size-4" aria-hidden />
      </span>
    );
  }
  return (
    // Зургийн домэйн урьдчилан мэдэгддэггүй тул next/image ашиглахгүй
    // (remotePatterns нь хуваалцсан next.config-д тохируулагдах шаардлагатай).
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={image.url}
      alt={image.alt || productName(product)}
      className="size-10 rounded-md border border-line object-cover"
      loading="lazy"
    />
  );
}
