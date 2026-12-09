/**
 * Catalog domain types.
 *
 * These are deliberately shaped to match the backend's `/api/v1` responses —
 * once the API is wired up, swapping the mock data in `src/lib/catalog.ts`
 * for fetch calls is enough; components stay unchanged.
 */

export type Locale = "mn" | "en";

export interface Category {
  id: string;
  slug: string;
  name: string;
  description: string;
  image: string;
  /** Which column of the header menu this appears in */
  group: "shop" | "collection";
  sortOrder: number;
}

export interface ColorOption {
  /** Display name, e.g. "Black" */
  name: string;
  /** Latin value used in URLs */
  value: string;
  hex: string;
}

export type SizeValue = "XS" | "S" | "M" | "L" | "XL" | "XXL" | "ONE";

export interface Variant {
  id: string;
  sku: string;
  color: string;
  size: SizeValue;
  price: number;
  /** Price before discount. null when not on sale */
  compareAtPrice: number | null;
  stock: number;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  description: string;
  /** Product detail bullets (materials, care) */
  details: string[];
  categorySlug: string;
  /** Starting price — for listing views */
  price: number;
  compareAtPrice: number | null;
  images: string[];
  colors: ColorOption[];
  sizes: SizeValue[];
  variants: Variant[];
  rating: number;
  reviewCount: number;
  isNew: boolean;
  isFeatured: boolean;
  tags: string[];
}

export interface CartLine {
  /** `${productId}:${color}:${size}` — unique key for the line in the cart */
  key: string;
  productId: string;
  slug: string;
  name: string;
  image: string;
  color: string;
  size: SizeValue;
  price: number;
  quantity: number;
  /** Remaining stock for this variant — caps quantity increments */
  maxQuantity: number;
}
