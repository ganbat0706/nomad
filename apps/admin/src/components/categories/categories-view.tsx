"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { FolderTree, Plus } from "lucide-react";
import { toast } from "sonner";

import { ConfirmDialog } from "@/components/confirm-dialog";
import { DataTable } from "@/components/data-table";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { apiDelete, apiList, errorMessage } from "@/lib/api";
import type { Filter, Sort } from "@/lib/types";

import { categoryColumns } from "./category-columns";
import { CategoryFormDialog } from "./category-form-dialog";
import { categoryName } from "./category-utils";
import type { Category } from "./types";

const ENTITY = "category";
const DEFAULT_SORT: Sort = { fieldName: "sortOrder", sortType: "asc" };
const SORTABLE_FIELDS = ["slug", "sortOrder", "isHidden"];

/**
 * Ангиллын жагсаалт. Хайлт, эрэмбэ, хуудаслалт бүгд backend дээр
 * (`POST /core/category/list`) хийгдэнэ. Эцэг ангиллын нэр болон формын
 * сонголтод бүх ангиллыг тусад нь (pageSize 0) ачаална.
 */
export function CategoriesView({
  canCreate,
  canUpdate,
  canDelete,
}: {
  canCreate: boolean;
  canUpdate: boolean;
  canDelete: boolean;
}) {
  const [page, setPage] = useState<{ rows: Category[]; count: number }>({ rows: [], count: 0 });
  const [allCategories, setAllCategories] = useState<Category[]>([]);
  const [pageNo, setPageNo] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<Sort>(DEFAULT_SORT);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  /** Хадгалсан/устгасны дараа жагсаалтыг дахин татах тоолуур. */
  const [reloadKey, setReloadKey] = useState(0);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [deleting, setDeleting] = useState<Category | null>(null);

  // Жагсаалтын хуудас. Төлөвийг зөвхөн хариу ирсний дараа шинэчилнэ —
  // ачаалж буй төлөвийг доорх үйлдлүүд өөрсдөө асаадаг.
  useEffect(() => {
    let active = true;
    const keyword = search.trim();
    const filter: Filter[] = keyword
      ? [{ fieldName: "slug", operation: "like", value: keyword }]
      : [];
    apiList<Category>(ENTITY, { filter, pageNo, pageSize, sort })
      .then((result) => {
        if (!active) return;
        setPage({ rows: result.rows, count: result.count });
        setError(null);
        setLoading(false);
      })
      .catch((caught: unknown) => {
        if (!active) return;
        setPage({ rows: [], count: 0 });
        setError(errorMessage(caught));
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [search, pageNo, pageSize, sort, reloadKey]);

  // Эцэг ангиллын нэр, формын сонголтод бүх ангилал хэрэгтэй (pageSize 0).
  useEffect(() => {
    let active = true;
    apiList<Category>(ENTITY, { pageNo: 1, pageSize: 0, sort: DEFAULT_SORT })
      .then((result) => {
        if (active) setAllCategories(result.rows);
      })
      .catch(() => {
        // Туслах өгөгдөл — алдаа гарвал жагсаалт slug-аараа ажиллана.
        if (active) setAllCategories([]);
      });
    return () => {
      active = false;
    };
  }, [reloadKey]);

  const refresh = useCallback(() => {
    setLoading(true);
    setReloadKey((key) => key + 1);
  }, []);

  function changeSearch(value: string) {
    if (value === search) return;
    setLoading(true);
    setSearch(value);
    setPageNo(1);
  }

  function changePage(next: number) {
    if (next === pageNo) return;
    setLoading(true);
    setPageNo(next);
  }

  function changePageSize(size: number) {
    if (size === pageSize) return;
    setLoading(true);
    setPageSize(size);
    setPageNo(1);
  }

  function changeSort(next: Sort) {
    if (next.fieldName === sort.fieldName && next.sortType === sort.sortType) return;
    setLoading(true);
    setSort(next);
    setPageNo(1);
  }

  function openCreate() {
    setEditing(null);
    setFormOpen(true);
  }

  // Баганын тодорхойлолт үүнээс хамаардаг тул лавлагаа тогтвортой байна.
  const openEdit = useCallback((category: Category) => {
    setEditing(category);
    setFormOpen(true);
  }, []);

  async function confirmDelete() {
    if (!deleting) return;
    try {
      await apiDelete(ENTITY, deleting.id);
      toast.success("Ангилал устгагдлаа");
      setDeleting(null);
      refresh();
    } catch (caught) {
      // Доторх бараа/дэд ангилалтай бол backend-ийн мессежийг шууд үзүүлнэ.
      toast.error(errorMessage(caught));
    }
  }

  const columns = useMemo(
    () =>
      categoryColumns({
        allCategories,
        canUpdate,
        canDelete,
        onEdit: openEdit,
        onDelete: setDeleting,
      }),
    [allCategories, canUpdate, canDelete, openEdit],
  );

  return (
    <>
      <PageHeader
        title="Ангилал"
        description="Дэлгүүрийн каталогийн ангиллын мод, мөн монгол, англи нэршил."
        actions={
          canCreate ? (
            <Button type="button" size="sm" onClick={openCreate}>
              <Plus className="size-4" aria-hidden />
              Шинэ ангилал
            </Button>
          ) : null
        }
      />

      <DataTable<Category>
        columns={columns}
        rows={page.rows}
        count={page.count}
        pageNo={pageNo}
        pageSize={pageSize}
        onPageChange={changePage}
        onPageSizeChange={changePageSize}
        numericFields={["sortOrder"]}
        sortableFields={SORTABLE_FIELDS}
        sort={sort}
        onSortChange={changeSort}
        search={search}
        onSearchChange={changeSearch}
        searchPlaceholder="Slug-аар хайх..."
        loading={loading}
        error={error}
        onRetry={refresh}
        emptyTitle={search.trim() ? "Хайлтад тохирох ангилал олдсонгүй" : "Ангилал бүртгэгдээгүй"}
        emptyDescription={
          search.trim()
            ? "Өөр түлхүүр үгээр хайж үзнэ үү."
            : "Эхний ангиллаа нэмснээр бараагаа бүлэглэх боломжтой болно."
        }
        emptyIcon={FolderTree}
        emptyAction={
          canCreate && !search.trim() ? (
            <Button type="button" size="sm" onClick={openCreate}>
              <Plus className="size-4" aria-hidden />
              Шинэ ангилал
            </Button>
          ) : undefined
        }
        getRowId={(row) => row.id}
      />

      {formOpen ? (
        <CategoryFormDialog
          category={editing}
          categories={allCategories}
          onClose={() => setFormOpen(false)}
          onSaved={() => {
            setFormOpen(false);
            refresh();
          }}
        />
      ) : null}

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={confirmDelete}
        title="Ангилал устгах"
        description={
          deleting
            ? `"${categoryName(deleting)}" ангиллыг устгах уу? Доторх бараа эсвэл дэд ангилалтай бол устгах боломжгүй.`
            : undefined
        }
      />
    </>
  );
}
