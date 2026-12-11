import type { Sort } from "@/lib/types";

/** URL-ээс уншсан жагсаалтын төлөв. */
export type ProductListParams = {
  pageNo: number;
  pageSize: number;
  search: string;
  sort: Sort;
};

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
  return {
    pageNo: toPositiveInt(firstValue(searchParams.page), 1),
    pageSize: toPositiveInt(firstValue(searchParams.size), DEFAULT_PAGE_SIZE),
    search: firstValue(searchParams.q).trim(),
    sort: {
      fieldName: SORTABLE_FIELDS.includes(sortField) ? sortField : "createdAt",
      sortType,
    },
  };
}
