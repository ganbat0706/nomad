"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { MessageSquareText } from "lucide-react";

import { DataTable } from "@/components/data-table";
import { PageHeader } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import { apiList, errorMessage } from "@/lib/api";
import { formatNumber } from "@/lib/format";
import type { Filter, Sort } from "@/lib/types";

import { reviewColumns } from "./review-columns";
import { ReviewDetailDialog } from "./review-detail-dialog";
import {
  REVIEW_STATUS_FILTERS,
  type ProductNameRow,
  type Review,
  type ReviewStatus,
} from "./types";

const SORTABLE = ["rating", "createdAt", "status"];

export function ReviewView({
  canUpdate,
  canDelete,
}: {
  canUpdate: boolean;
  canDelete: boolean;
}) {
  const [rows, setRows] = useState<Review[]>([]);
  const [count, setCount] = useState(0);
  const [pendingCount, setPendingCount] = useState(0);
  const [productNames, setProductNames] = useState<Map<string, ProductNameRow>>(new Map());
  const [status, setStatus] = useState<"" | ReviewStatus>("");
  const [pageNo, setPageNo] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [sort, setSort] = useState<Sort>({ fieldName: "createdAt", sortType: "desc" });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [selected, setSelected] = useState<Review | null>(null);

  const reload = useCallback(() => setReloadKey((key) => key + 1), []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    const filter: Filter[] = status
      ? [{ fieldName: "status", value: status, operation: "=" }]
      : [];

    Promise.all([
      apiList<Review>("review", { filter, pageNo, pageSize, sort }),
      apiList<Review>("review", {
        filter: [{ fieldName: "status", value: "pending", operation: "=" }],
        pageNo: 1,
        pageSize: 1,
        sort: { fieldName: "createdAt", sortType: "desc" },
      }),
    ])
      .then(async ([list, pending]) => {
        if (cancelled) return;
        setRows(list.rows);
        setCount(list.count);
        setPendingCount(pending.count);
        setProductNames(await fetchProductNames(list.rows));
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
  }, [status, pageNo, pageSize, sort, reloadKey]);

  const columns = useMemo(() => reviewColumns({ productNames }), [productNames]);

  return (
    <>
      <PageHeader
        title="Сэтгэгдэл"
        description="Худалдан авагчдын бичсэн сэтгэгдлийг хянаж, дэлгүүрт харуулах эсэхийг шийднэ."
        actions={
          pendingCount > 0 ? (
            <Badge tone="warning">
              {formatNumber(pendingCount)} сэтгэгдэл хүлээгдэж байна
            </Badge>
          ) : (
            <Badge tone="success">Хүлээгдэж буй сэтгэгдэл алга</Badge>
          )
        }
      />

      <DataTable
        filters={
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Төлөвөөр шүүх">
            {REVIEW_STATUS_FILTERS.map((item) => {
              const active = status === item.value;
              return (
                <button
                  key={item.value || "all"}
                  type="button"
                  aria-pressed={active}
                  data-active={active}
                  onClick={() => {
                    setStatus(item.value);
                    setPageNo(1);
                  }}
                  className="chip"
                >
                  {item.label}
                  {item.value === "pending" && pendingCount > 0 ? ` (${pendingCount})` : ""}
                </button>
              );
            })}
          </div>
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
        numericFields={["rating"]}
        sortableFields={SORTABLE}
        sort={sort}
        onSortChange={setSort}
        loading={loading}
        error={error}
        onRetry={reload}
        getRowId={(row) => row.id}
        onRowClick={(row) => setSelected(row)}
        emptyTitle={status ? "Энэ төлөвт сэтгэгдэл алга" : "Сэтгэгдэл хараахан ирээгүй байна"}
        emptyDescription={
          status
            ? "Өөр төлөв сонгож үзнэ үү."
            : "Худалдан авагч дэлгүүрт сэтгэгдэл бичмэгц энд хүлээгдэж буй төлөвтэй харагдана."
        }
        emptyIcon={MessageSquareText}
      />

      <ReviewDetailDialog
        review={selected}
        productNames={productNames}
        canUpdate={canUpdate}
        canDelete={canDelete}
        onClose={() => setSelected(null)}
        onChanged={reload}
      />
    </>
  );
}

/**
 * Барааны нэр нь `core_product_translation`-д байдаг ба сэтгэгдлийн list нь
 * `Product`-ийг л preload хийдэг тул нэрийг каталогоос авна.
 * (`ListRequest.filter.value` нь массив дэмждэггүй тул `id in (...)` биш —
 * бүх барааг нэг удаа ачаална.)
 */
async function fetchProductNames(reviews: Review[]): Promise<Map<string, ProductNameRow>> {
  if (reviews.length === 0) return new Map();
  try {
    const result = await apiList<ProductNameRow>("product", {
      pageSize: 0,
      sort: { fieldName: "slug", sortType: "asc" },
    });
    return new Map(result.rows.map((row) => [row.id, row]));
  } catch {
    // Барааны нэр авч чадаагүй ч сэтгэгдлийн жагсаалт slug-аараа ажиллана.
    return new Map();
  }
}
