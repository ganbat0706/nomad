import type { Sort } from "@/lib/types";

/** URL-ээс уншсан жагсаалтын төлөв. */
export type ProductStatusFilter = "" | "draft" | "active" | "archived";

export type ProductListParams = {
  pageNo: number;
  pageSize: number;
  search: string;
  status: ProductStatusFilter;
  sort: Sort;
};

/** URL-ээс ирсэн утгыг зөвшөөрөгдсөн төлөвт хязгаарлана. */
const STATUSES: ProductStatusFilter[] = ["draft", "active", "archived"];

/** Backend-ийн багана (`core_product`) дээр л эрэмбэлэх боломжтой. */
export const SORTABLE_FIELDS = ["slug", "status", "basePrice", "createdAt"];

const DEFAULT_PAGE_SIZE = 20;

function firstValue(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

function toPositiveInt(value: string, fallback: number): number {
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

export function parseProductListParams(
  searchParams: Record<string, string | string[] | undefined>,
): ProductListParams {
  const sortField = firstValue(searchParams.sort);
  const sortType = firstValue(searchParams.dir) === "asc" ? "asc" : "desc";
  const status = firstValue(searchParams.status) as ProductStatusFilter;
  return {
    pageNo: toPositiveInt(firstValue(searchParams.page), 1),
    pageSize: toPositiveInt(firstValue(searchParams.size), DEFAULT_PAGE_SIZE),
    search: firstValue(searchParams.q).trim(),
    status: STATUSES.includes(status) ? status : "",
    sort: {
      fieldName: SORTABLE_FIELDS.includes(sortField) ? sortField : "createdAt",
      sortType,
    },
  };
}
