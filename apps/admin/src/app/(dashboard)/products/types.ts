/**
 * Барааны модулийн төрлүүд. Талбарын нэрсийг back-core-ийн бодит хариунаас
 * (`GET /core/product/:id`, `core-common/pkg/models`) авсан — таамаглаагүй.
 */

export type ProductStatus = "draft" | "active" | "archived";

/** Статусын сонголт — `StatusBadge` өөрөө монгол нэрийг мэднэ. */
export const PRODUCT_STATUS_OPTIONS: { value: ProductStatus; label: string }[] = [
  { value: "draft", label: "Ноорог" },
  { value: "active", label: "Идэвхтэй" },
  { value: "archived", label: "Архивласан" },
];

/** Backend зөвхөн энэ хоёр хэлийг зөвшөөрнө (`cleanTranslations`). */
export const PRODUCT_LOCALES = ["mn", "en"] as const;
export type ProductLocale = (typeof PRODUCT_LOCALES)[number];

export const LOCALE_LABELS: Record<ProductLocale, string> = {
  mn: "Монгол",
  en: "English",
};

export type ProductTranslation = {
  id: string;
  productId: string;
  locale: ProductLocale;
  name: string;
  description: string;
  careInfo: string;
};

export type ProductImage = {
  id: string;
  productId: string;
  variantId: string | null;
  url: string;
  alt: string;
  sortOrder: number;
};

export type ProductOptionValue = {
  id: string;
  optionId: string;
  value: string;
  /** Зөвхөн өнгөний сонголтод утгатай, жишээ нь "#111111". */
  hex: string;
  sortOrder: number;
};

export type ProductOption = {
  id: string;
  productId: string;
  name: string;
  sortOrder: number;
  values?: ProductOptionValue[];
};

export type VariantOptionValue = {
  id: string;
  variantId: string;
  optionValueId: string;
  optionValue?: ProductOptionValue;
};

/** Худалдан авагчийн авдаг жинхэнэ нэгж — үнэ нь энд байна. */
export type ProductVariant = {
  id: string;
  productId: string;
  sku: string;
  price: number;
  compareAtPrice: number;
  barcode: string;
  weightGram: number;
  isDisabled: boolean;
  sortOrder: number;
  optionValues?: VariantOptionValue[];
  availableQuantity: number;
};

export type CategoryTranslation = {
  id: string;
  categoryId: string;
  locale: string;
  name: string;
  description: string;
};

export type Category = {
  id: string;
  slug: string;
  parentId: string | null;
  sortOrder: number;
  isHidden: boolean;
  imageUrl: string;
  translations?: CategoryTranslation[];
};

export type Product = {
  id: string;
  slug: string;
  categoryId: string | null;
  brand: string;
  status: ProductStatus;
  basePrice: number;
  compareAtPrice: number;
  isFeatured: boolean;
  category?: Category | null;
  /** Жагсаалтад: preload хийгддэг. Хоосон бол талбар огт ирэхгүй. */
  translations?: ProductTranslation[];
  images?: ProductImage[];
  /** Зөвхөн `GET /core/product/:id`-д ирнэ. */
  options?: ProductOption[];
  variants?: ProductVariant[];
  createdAt: string;
  updatedAt: string;
};

/** Ангиллын сонгох жагсаалтад хэрэгтэй хамгийн бага хэлбэр. */
export type CategoryOption = {
  id: string;
  label: string;
};

/** `POST /core/product` ба `PUT /core/product/:id`-ийн body. */
export type ProductPayload = {
  slug: string;
  categoryId: string | null;
  brand: string;
  status: ProductStatus;
  basePrice: number;
  compareAtPrice: number;
  isFeatured: boolean;
  translations: { locale: ProductLocale; name: string; description: string; careInfo: string }[];
  images: { id: string; variantId: string | null; url: string; alt: string; sortOrder: number }[];
  options: {
    id: string;
    name: string;
    sortOrder: number;
    values: { id: string; value: string; hex: string; sortOrder: number }[];
  }[];
};

/** `PUT /core/product/variant/:id` — `optionValueIds` огт илгээхгүй бол хослол хэвээр үлдэнэ. */
export type VariantUpdatePayload = {
  sku: string;
  price: number;
  compareAtPrice: number;
  barcode: string;
  weightGram: number;
  isDisabled: boolean;
  sortOrder: number;
};

/** `POST /core/product/variant/generate` */
export type VariantGeneratePayload = {
  productId: string;
  skuPrefix: string;
  price: number;
  compareAtPrice: number;
};

/** Ангиллын монгол нэр (эс бөгөөс англи нэр, эс бөгөөс slug). */
export function categoryLabel(category: Category): string {
  const translations = category.translations ?? [];
  const mn = translations.find((item) => item.locale === "mn" && item.name);
  if (mn) return mn.name;
  const any = translations.find((item) => item.name);
  return any?.name ?? category.slug;
}

/** Барааны харагдах нэр — монгол, байхгүй бол англи, эс бөгөөс slug. */
export function productName(product: Product): string {
  const translations = product.translations ?? [];
  const mn = translations.find((item) => item.locale === "mn" && item.name);
  if (mn) return mn.name;
  const any = translations.find((item) => item.name);
  return any?.name ?? product.slug;
}

/** Variant-ын сонголтын хослолыг эрэмбэтэй жагсаана ("S · Black"). */
export function variantOptionValues(variant: ProductVariant): ProductOptionValue[] {
  return (variant.optionValues ?? [])
    .map((item) => item.optionValue)
    .filter((value): value is ProductOptionValue => Boolean(value));
}
