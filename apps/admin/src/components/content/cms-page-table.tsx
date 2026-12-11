"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { translationOf, type CmsPage } from "@/app/(dashboard)/content/_lib/content";
import { CmsPageDialog } from "@/components/content/cms-page-dialog";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { DataTable } from "@/components/data-table";
import { StatusBadge } from "@/components/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { apiDelete, apiList, errorMessage } from "@/lib/api";
import { formatDateTime } from "@/lib/format";
import { hasPermission } from "@/lib/permissions";
import { adminColumnHelper } from "@/lib/table";
import type { Sort } from "@/lib/types";

const DEFAULT_SORT: Sort = { fieldName: "sortOrder", sortType: "asc" };

/** Статик хуудсуудын жагсаалт ба CRUD. */
export function CmsPageTable({ permissions }: { permissions: string[] }) {
  const canCreate = hasPermission(permissions, "cmsPage.create");
  const canUpdate = hasPermission(permissions, "cmsPage.update");
  const canDelete = hasPermission(permissions, "cmsPage.delete");

  const [rows, setRows] = useState<CmsPage[]>([]);
  const [count, setCount] = useState(0);
  const [pageNo, setPageNo] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [sort, setSort] = useState<Sort>(DEFAULT_SORT);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [editing, setEditing] = useState<CmsPage | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [removing, setRemoving] = useState<CmsPage | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await apiList<CmsPage>("cms/page", {
        pageNo,
        pageSize,
        sort,
        filter: search.trim()
          ? [{ fieldName: "slug", operation: "like", value: search.trim() }]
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
      const response = await apiDelete("cms/page", removing.id);
      toast.success(response.responseMsg);
      setRemoving(null);
      await load();
    } catch (caught) {
      toast.error(errorMessage(caught));
    }
  }

  const columns = useMemo(() => {
    const helper = adminColumnHelper<CmsPage>();
    return helper.columns([
      helper.accessor("slug", {
        header: "Слаг",
        cell: (info) => <span className="font-mono text-xs">{info.getValue()}</span>,
      }),
      helper.display({
        id: "title",
        header: "Монгол гарчиг",
        cell: ({ row }) => (
          <span className="block max-w-64 truncate">
            {translationOf(row.original, "mn")?.title || "—"}
          </span>
        ),
      }),
      helper.display({
        id: "locales",
        header: "Хэл",
        cell: ({ row }) => (
          <div className="flex gap-1">
            {(row.original.translations ?? []).map((item) => (
              <Badge key={item.id} tone="neutral">
                {item.locale.toUpperCase()}
              </Badge>
            ))}
            {(row.original.translations ?? []).length === 0 ? "—" : null}
          </div>
        ),
      }),
      helper.accessor("isPublished", {
        header: "Төлөв",
        cell: (info) => <StatusBadge status={info.getValue() ? "published" : "draft"} />,
      }),
      helper.accessor("updatedAt", {
        header: "Шинэчилсэн",
        cell: (info) => (
          <span className="whitespace-nowrap text-xs text-muted">
            {formatDateTime(info.getValue())}
          </span>
        ),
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
              Хуудас нэмэх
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
        sortableFields={["slug", "sortOrder", "updatedAt"]}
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
        searchPlaceholder="Слагаар хайх..."
        loading={loading}
        error={error}
        onRetry={() => void load()}
        emptyTitle="Хуудас алга"
        emptyDescription={
          canCreate
            ? "“Хуудас нэмэх” товчоор “Бидний тухай”, “Үйлчилгээний нөхцөл” зэрэг хуудсаа үүсгэнэ үү."
            : "Одоогоор бүртгэгдсэн хуудас байхгүй байна."
        }
        getRowId={(row) => row.id}
      />

      <CmsPageDialog
        open={dialogOpen}
        page={editing}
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
        title="Хуудас устгах"
        description={`“${removing?.slug}” хуудсыг бүх орчуулгатай нь устгах уу? Үйлдлийг буцаах боломжгүй.`}
      />
    </>
  );
}
