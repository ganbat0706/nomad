import { apiList } from "@/lib/api";

import type { Product, ProductVariant } from "./types";

/**
 * Үлдэгдлийн жагсаалт нь `Variant.Product`-ийг preload хийдэг ч барааны
 * НЭР нь `core_product_translation`-д байдаг тул энд тусад нь ачаалж
 * `productId → нэр/зураг` таних хүснэгт болгоно.
 */
export type Catalog = {
  variants: ProductVariant[];
  variantById: Map<string, ProductVariant>;
  productById: Map<string, Product>;
};

export const EMPTY_CATALOG: Catalog = {
  variants: [],
  variantById: new Map(),
  productById: new Map(),
};

/** Mongolian нэрийг урьтал болгоно, байхгүй бол англи, эцэст нь slug. */
export function productName(product: Product | null | undefined): string {
  if (!product) return "—";
  const translations = product.translations ?? [];
  const mn = translations.find((item) => item.locale === "mn");
  return mn?.name ?? translations[0]?.name ?? product.slug;
}

/** Variantын зураг эхэнд, байхгүй бол барааны эхний зураг. */
export function productImage(
  product: Product | null | undefined,
  variantId?: string,
): string | null {
  const images = product?.images ?? [];
  if (images.length === 0) return null;
  const own = variantId ? images.find((image) => image.variantId === variantId) : undefined;
  return own?.url ?? images[0].url;
}

/** "L / Black" — сонголтуудыг нэг мөр болгоно. */
export function variantLabel(variant: ProductVariant | null | undefined): string {
  const values = (variant?.optionValues ?? [])
    .map((item) => item.optionValue?.value)
    .filter((value): value is string => Boolean(value));
  return values.length > 0 ? values.join(" / ") : "—";
}

/**
 * Бүх хувилбар, бараа нэг дор. Дэлгүүрийн каталог жижиг тул `pageSize: 0`
 * (бүгд) хангалттай — хэдэн мянган хувилбартай болбол хуудаслах хэрэгтэй.
 */
export async function fetchCatalog(): Promise<Catalog> {
  const [variants, products] = await Promise.all([
    apiList<ProductVariant>("product/variant", {
      pageSize: 0,
      sort: { fieldName: "sku", sortType: "asc" },
    }),
    apiList<Product>("product", {
      pageSize: 0,
      sort: { fieldName: "slug", sortType: "asc" },
    }),
  ]);

  return {
    variants: variants.rows,
    variantById: new Map(variants.rows.map((row) => [row.id, row])),
    productById: new Map(products.rows.map((row) => [row.id, row])),
  };
}

/** Мөрийн барааны нэрийг каталогоос, эс бөгөөс preload-оос олно. */
export function resolveProduct(
  catalog: Catalog,
  variant: ProductVariant | null | undefined,
): Product | null {
  if (!variant) return null;
  return catalog.productById.get(variant.productId) ?? variant.product ?? null;
}
