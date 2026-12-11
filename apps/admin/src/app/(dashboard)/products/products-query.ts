import { errorMessage } from "@/lib/api";
import { serverFetch, serverList } from "@/lib/api.server";

import type { ProductListParams } from "./list-params";
import {
  categoryLabel,
  type Category,
  type CategoryOption,
  type Product,
  type ProductVariant,
} from "./types";

export type ProductListData = {
  rows: Product[];
  count: number;
  /** Барааны id → variant-ын тоо. Жагсаалтын хариунд variant ирдэггүй. */
  variantCounts: Record<string, number>;
  error: string | null;
};

/**
 * Жагсаалтыг сервер талд ачаална. Хайлтыг backend нь зөвхөн жинхэнэ
 * баганаар шүүдэг тул (`ApplyListFilters`) slug-аар хайна — орчуулгын
 * нэрээр шүүх боломж одоогоор байхгүй.
 */
export async function loadProductList(params: ProductListParams): Promise<ProductListData> {
  try {
    const { rows, count } = await serverList<Product>("product", {
      filter: [
        ...(params.search
          ? [{ fieldName: "slug", operation: "like" as const, value: params.search }]
          : []),
        ...(params.status
          ? [{ fieldName: "status", operation: "=" as const, value: params.status }]
          : []),
      ],
      pageNo: params.pageNo,
      pageSize: params.pageSize,
      sort: params.sort,
    });
    return { rows, count, variantCounts: await loadVariantCounts(rows), error: null };
  } catch (error) {
    return { rows: [], count: 0, variantCounts: {}, error: errorMessage(error) };
  }
}

/**
 * Хуудсан дахь бараануудын variant-ын тоог нэг хүсэлтээр авна.
 * `value` нь массив байх тул `apiList`-ийн Filter төрөлд багтахгүй —
 * body-г шууд бичиж `serverFetch`-ээр явуулна.
 */
async function loadVariantCounts(rows: Product[]): Promise<Record<string, number>> {
  const ids = rows.map((row) => row.id);
  if (ids.length === 0) return {};
  try {
    const response = await serverFetch<ProductVariant[]>("/core/product/variant/list", {
      method: "POST",
      body: {
        filter: [{ fieldName: "productId", operation: "in", value: ids }],
        pageNo: 1,
        pageSize: 0,
        sort: { fieldName: "sortOrder", sortType: "asc" },
      },
    });
    const counts: Record<string, number> = {};
    for (const variant of response.data ?? []) {
      counts[variant.productId] = (counts[variant.productId] ?? 0) + 1;
    }
    return counts;
  } catch {
    // Qty гарахгүй нь жагсаалтыг бүтэн унагаах шалтгаан биш — "—" харагдана.
    return {};
  }
}

export type CategoryOptionsResult = {
  options: CategoryOption[];
  error: string | null;
};

/** Ангиллын сонголт — бүх мөр (pageSize 0), монгол нэрээр. */
export async function loadCategoryOptions(): Promise<CategoryOptionsResult> {
  try {
    const { rows } = await serverList<Category>("category", {
      filter: [],
      pageNo: 1,
      pageSize: 0,
      sort: { fieldName: "sortOrder", sortType: "asc" },
      preloads: ["Translations"],
    });
    return {
      options: rows.map((row) => ({ id: row.id, label: categoryLabel(row) })),
      error: null,
    };
  } catch (error) {
    return { options: [], error: errorMessage(error) };
  }
}

/** Нэг барааг бүрэн (сонголт, variant, зурагтай) уншина. */
export async function loadProduct(id: string): Promise<{ product: Product | null; error: string | null }> {
  try {
    const response = await serverFetch<Product>(`/core/product/${id}`, { method: "GET" });
    return { product: response.data, error: null };
  } catch (error) {
    return { product: null, error: errorMessage(error) };
  }
}
