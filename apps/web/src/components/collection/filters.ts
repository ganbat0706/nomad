import type { ProductQuery, SortKey } from "@/lib/catalog";
import type { SizeValue } from "@/lib/types";
import { formatPrice } from "@/lib/format";

/**
 * Шүүлтүүрийн ганц эх үнэн нь URL. Энэ модуль URL ↔ Filters хөрвүүлэлтийг
 * хийнэ, React-аас хамааралгүй тул server болон client хоёуланд нь ашиглагдана.
 *
 *   ?color=black,cream&size=M,L&min=150000&max=300000&sort=price-asc
 */

export type SearchParams = Record<string, string | string[] | undefined>;

export interface Filters {
  colors: string[];
  sizes: SizeValue[];
  minPrice: number | null;
  maxPrice: number | null;
  sort: SortKey;
}

export const DEFAULT_SORT: SortKey = "featured";

export const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: "featured", label: "Featured" },
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "rating", label: "Top rated" },
];

export interface PriceRange {
  label: string;
  min: number | null;
  max: number | null;
}

export const PRICE_RANGES: PriceRange[] = [
  { label: "Under 150,000₮", min: null, max: 150_000 },
  { label: "150,000₮ – 300,000₮", min: 150_000, max: 300_000 },
  { label: "300,000₮ – 500,000₮", min: 300_000, max: 500_000 },
  { label: "Over 500,000₮", min: 500_000, max: null },
];

const SIZE_VALUES: SizeValue[] = ["XS", "S", "M", "L", "XL", "XXL", "ONE"];
const SORT_KEYS = SORT_OPTIONS.map((o) => o.value);

/** `a,b` болон давтагдсан `?k=a&k=b` хоёуланг нь дэмжинэ */
function readList(sp: SearchParams, key: string): string[] {
  const raw = sp[key];
  const parts = Array.isArray(raw) ? raw : raw ? [raw] : [];
  return [...new Set(parts.flatMap((p) => p.split(",")).map((s) => s.trim()).filter(Boolean))];
}

function readNumber(sp: SearchParams, key: string): number | null {
  const raw = sp[key];
  const value = Number(Array.isArray(raw) ? raw[0] : raw);
  return Number.isFinite(value) && value >= 0 ? value : null;
}

export function parseFilters(sp: SearchParams): Filters {
  const sortRaw = Array.isArray(sp.sort) ? sp.sort[0] : sp.sort;
  const sort = SORT_KEYS.includes(sortRaw as SortKey) ? (sortRaw as SortKey) : DEFAULT_SORT;
  return {
    colors: readList(sp, "color"),
    sizes: readList(sp, "size").filter((s): s is SizeValue => SIZE_VALUES.includes(s as SizeValue)),
    minPrice: readNumber(sp, "min"),
    maxPrice: readNumber(sp, "max"),
    sort,
  };
}

export function toQuery(filters: Filters, base: ProductQuery = {}): ProductQuery {
  return {
    ...base,
    colors: filters.colors.length ? filters.colors : undefined,
    sizes: filters.sizes.length ? filters.sizes : undefined,
    minPrice: filters.minPrice ?? undefined,
    maxPrice: filters.maxPrice ?? undefined,
    sort: filters.sort,
  };
}

/** Анхдагч утгуудыг URL-д бичихгүй — цэвэр, хуваалцахад тохиромжтой холбоос */
export function toSearchString(filters: Filters): string {
  const p = new URLSearchParams();
  if (filters.colors.length) p.set("color", filters.colors.join(","));
  if (filters.sizes.length) p.set("size", filters.sizes.join(","));
  if (filters.minPrice !== null) p.set("min", String(filters.minPrice));
  if (filters.maxPrice !== null) p.set("max", String(filters.maxPrice));
  if (filters.sort !== DEFAULT_SORT) p.set("sort", filters.sort);
  const s = p.toString();
  return s ? `?${s}` : "";
}

export function toggleColor(f: Filters, value: string): Filters {
  const colors = f.colors.includes(value) ? f.colors.filter((c) => c !== value) : [...f.colors, value];
  return { ...f, colors };
}

export function toggleSize(f: Filters, value: SizeValue): Filters {
  const sizes = f.sizes.includes(value) ? f.sizes.filter((s) => s !== value) : [...f.sizes, value];
  return { ...f, sizes };
}

export function isPriceRangeActive(f: Filters, r: PriceRange): boolean {
  return f.minPrice === r.min && f.maxPrice === r.max;
}

/** Идэвхтэй завсар дээр дахин дарвал арилна */
export function setPriceRange(f: Filters, r: PriceRange): Filters {
  if (isPriceRangeActive(f, r)) return { ...f, minPrice: null, maxPrice: null };
  return { ...f, minPrice: r.min, maxPrice: r.max };
}

export function setSort(f: Filters, sort: SortKey): Filters {
  return { ...f, sort };
}

/** Эрэмбэлэлт нь шүүлтүүр биш — "Бүгдийг цэвэрлэх" дээр хадгалагдана */
export function clearFilters(f: Filters): Filters {
  return { colors: [], sizes: [], minPrice: null, maxPrice: null, sort: f.sort };
}

export function hasActiveFilters(f: Filters): boolean {
  return f.colors.length > 0 || f.sizes.length > 0 || f.minPrice !== null || f.maxPrice !== null;
}

export function priceLabel(min: number | null, max: number | null): string {
  const preset = PRICE_RANGES.find((r) => r.min === min && r.max === max);
  if (preset) return preset.label;
  if (min !== null && max !== null) return `${formatPrice(min)} – ${formatPrice(max)}`;
  if (min !== null) return `Over ${formatPrice(min)}`;
  if (max !== null) return `Under ${formatPrice(max)}`;
  return "";
}
