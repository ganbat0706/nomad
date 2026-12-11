"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ImageOff, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

import {
  bannerPlacementLabel,
  isBannerExpired,
  isBannerPending,
  type Banner,
} from "@/app/(dashboard)/content/_lib/content";
import { BannerDialog } from "@/components/content/banner-dialog";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { DataTable } from "@/components/data-table";
import { StatusBadge } from "@/components/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { apiDelete, apiList, errorMessage } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { hasPermission } from "@/lib/permissions";
import { adminColumnHelper } from "@/lib/table";
import type { Sort } from "@/lib/types";

const DEFAULT_SORT: Sort = { fieldName: "sortOrder", sortType: "asc" };

/** Дэлгүүрийн баннерын жагсаалт ба CRUD. */
export function BannerTable({ permissions }: { permissions: string[] }) {
  const canCreate = hasPermission(permissions, "banner.create");
  const canUpdate = hasPermission(permissions, "banner.update");
  const canDelete = hasPermission(permissions, "banner.delete");

  const [rows, setRows] = useState<Banner[]>([]);
  const [count, setCount] = useState(0);
  const [pageNo, setPageNo] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [sort, setSort] = useState<Sort>(DEFAULT_SORT);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [editing, setEditing] = useState<Banner | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [removing, setRemoving] = useState<Banner | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await apiList<Banner>("banner", {
        pageNo,
        pageSize,
        sort,
        filter: search.trim()
          ? [{ fieldName: "title", operation: "like", value: search.trim() }]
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
      const response = await apiDelete("banner", removing.id);
      toast.success(response.responseMsg);
      setRemoving(null);
      await load();
    } catch (caught) {
      toast.error(errorMessage(caught));
    }
  }

  const columns = useMemo(() => {
    const helper = adminColumnHelper<Banner>();
    return helper.columns([
      helper.accessor("placement", {
        header: "Байрлал",
        cell: (info) => <Badge tone="info">{bannerPlacementLabel(info.getValue())}</Badge>,
      }),
      helper.display({
        id: "image",
        header: "Зураг",
        cell: ({ row }) => <RowImage banner={row.original} />,
      }),
      helper.accessor("linkUrl", {
        header: "Холбоос",
        cell: (info) => (
          <span className="block max-w-56 truncate text-xs text-muted">
            {info.getValue() || "—"}
          </span>
        ),
      }),
      helper.accessor("sortOrder", { header: "Эрэмбэ" }),
      helper.display({
        id: "period",
        header: "Хугацаа",
        cell: ({ row }) => <RowPeriod banner={row.original} />,
      }),
      helper.accessor("isHidden", {
        header: "Төлөв",
        cell: (info) => <StatusBadge status={!info.getValue()} />,
      }),
      helper.display({
        id: "actions",
        header: "",
        cell: ({ row }) => (
          <div className="flex justify-end gap-1">
            {canUpdate ? (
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
            ) : null}
            {canDelete ? (
              <Button
                variant="ghost"
                size="icon"
                type="button"
                aria-label="Устгах"
                onClick={() => setRemoving(row.original)}
              >
                <Trash2 className="size-4 text-accent" aria-hidden />
              </Button>
            ) : null}
          </div>
        ),
      }),
    ]);
  }, [canUpdate, canDelete]);

  return (
    <>
      <DataTable
        toolbarActions={
          canCreate ? (
            <Button
              type="button"
              size="sm"
              onClick={() => {
                setEditing(null);
                setDialogOpen(true);
              }}
            >
              <Plus className="size-4" aria-hidden />
              Баннер нэмэх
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
        numericFields={["sortOrder"]}
        sortableFields={["placement", "sortOrder", "createdAt"]}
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
        searchPlaceholder="Гарчгаар хайх..."
        loading={loading}
        error={error}
        onRetry={() => void load()}
        emptyTitle="Баннер алга"
        emptyDescription={
          canCreate
            ? "“Баннер нэмэх” товчоор дэлгүүрийн нүүрэнд гарах эхний баннераа үүсгэнэ үү."
            : "Одоогоор бүртгэгдсэн баннер байхгүй байна."
        }
        getRowId={(row) => row.id}
      />

      <BannerDialog
        open={dialogOpen}
        banner={editing}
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
        title="Баннер устгах"
        description={`“${removing?.title || removing?.placement}” баннерыг устгах уу? Үйлдлийг буцаах боломжгүй.`}
      />
    </>
  );
}

function RowImage({ banner }: { banner: Banner }) {
  return (
    <div className="flex items-center gap-2">
      {banner.imageUrl ? (
        // Зураг гадны домэйноос ирдэг тул энгийн <img> ашиглав.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={banner.imageUrl}
          alt=""
          className="h-9 w-16 shrink-0 rounded border border-line object-cover"
        />
      ) : (
        <span className="flex h-9 w-16 shrink-0 items-center justify-center rounded border border-dashed border-line-strong text-muted">
          <ImageOff className="size-4" aria-hidden />
        </span>
      )}
      <span className="block max-w-40 truncate text-sm">{banner.title || "—"}</span>
    </div>
  );
}

function RowPeriod({ banner }: { banner: Banner }) {
  const expired = isBannerExpired(banner);
  const pending = isBannerPending(banner);
  return (
    <div className="space-y-1">
      <p className="whitespace-nowrap text-xs text-muted">
        {banner.startsAt || banner.endsAt
          ? `${formatDate(banner.startsAt)} — ${formatDate(banner.endsAt)}`
          : "Хугацаагүй"}
      </p>
      {expired ? <Badge tone="danger">Хугацаа дууссан</Badge> : null}
      {!expired && pending ? <Badge tone="warning">Хүлээгдэж буй</Badge> : null}
    </div>
  );
}
