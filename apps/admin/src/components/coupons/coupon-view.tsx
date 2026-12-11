"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";

import { ConfirmDialog } from "@/components/confirm-dialog";
import { DataTable } from "@/components/data-table";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { apiDelete, apiList, errorMessage } from "@/lib/api";
import type { Filter, Sort } from "@/lib/types";

import { couponColumns } from "./coupon-columns";
import { CouponFormDialog } from "./coupon-form-dialog";
import type { Coupon } from "./types";

const SORTABLE = ["code", "value", "endsAt", "usedCount", "createdAt"];

export function CouponView({
  canCreate,
  canUpdate,
  canDelete,
}: {
  canCreate: boolean;
  canUpdate: boolean;
  canDelete: boolean;
}) {
  const [rows, setRows] = useState<Coupon[]>([]);
  const [count, setCount] = useState(0);
  const [pageNo, setPageNo] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<Sort>({ fieldName: "code", sortType: "asc" });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [editing, setEditing] = useState<Coupon | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [removing, setRemoving] = useState<Coupon | null>(null);

  const reload = useCallback(() => setReloadKey((key) => key + 1), []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    const filter: Filter[] = search.trim()
      ? [{ fieldName: "code", value: search.trim().toUpperCase(), operation: "like" }]
      : [];

    apiList<Coupon>("coupon", { filter, pageNo, pageSize, sort })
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

  const openForm = useCallback((coupon: Coupon | null) => {
    setEditing(coupon);
    setFormOpen(true);
  }, []);

  async function handleDelete() {
    if (!removing) return;
    try {
      // Ашиглагдсан купоныг backend устгахын оронд идэвхгүй болгоно —
      // ялгааг `responseMsg` дээр нь хэлнэ.
      const response = await apiDelete("coupon", removing.id);
      toast.success(response.responseMsg || "Устгалаа");
      reload();
    } catch (cause) {
      toast.error(errorMessage(cause));
    } finally {
      setRemoving(null);
    }
  }

  const columns = useMemo(
    () =>
      couponColumns({
        canUpdate,
        canDelete,
        onEdit: (coupon) => openForm(coupon),
        onDelete: (coupon) => setRemoving(coupon),
      }),
    [canUpdate, canDelete, openForm],
  );

  const isUsed = Boolean(removing && removing.usedCount > 0);

  return (
    <>
      <PageHeader
        title="Хөнгөлөлт"
        description="Худалдан авагчийн ашиглах хөнгөлөлтийн кодууд."
        actions={
          canCreate ? (
            <Button type="button" size="sm" onClick={() => openForm(null)}>
              <Plus className="size-4" aria-hidden />
              Хөнгөлөлт нэмэх
            </Button>
          ) : null
        }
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
        numericFields={["value", "minSubtotal", "usedCount"]}
        sortableFields={SORTABLE}
        sort={sort}
        onSortChange={setSort}
        search={search}
        onSearchChange={(value) => {
          setSearch(value);
          setPageNo(1);
        }}
        searchPlaceholder="Кодоор хайх..."
        loading={loading}
        error={error}
        onRetry={reload}
        getRowId={(row) => row.id}
        emptyTitle="Хөнгөлөлт бүртгэгдээгүй байна"
        emptyDescription={
          canCreate
            ? "«Хөнгөлөлт нэмэх» товчоор эхний урамшууллын кодоо үүсгэнэ үү."
            : "Хөнгөлөлт үүсгэх эрх танд байхгүй байна."
        }
      />

      <CouponFormDialog
        open={formOpen}
        coupon={editing}
        onClose={() => setFormOpen(false)}
        onSaved={reload}
      />

      <ConfirmDialog
        open={Boolean(removing)}
        onClose={() => setRemoving(null)}
        onConfirm={handleDelete}
        title={isUsed ? "Хөнгөлөлтийг идэвхгүй болгох уу?" : "Хөнгөлөлтийг устгах уу?"}
        description={
          isUsed
            ? `«${removing?.code ?? ""}» код ${removing?.usedCount ?? 0} удаа ашиглагдсан тул устгахгүй — өмнөх захиалгууд хүчинтэй байхын тулд зөвхөн ИДЭВХГҮЙ болно.`
            : `«${removing?.code ?? ""}» кодыг устгана. Энэ үйлдлийг буцаах боломжгүй.`
        }
        confirmLabel={isUsed ? "Идэвхгүй болгох" : "Устгах"}
      />
    </>
  );
}
