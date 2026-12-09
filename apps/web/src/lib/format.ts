/** Formats a price in Mongolian tugrik: 289000 → "289,000₮" */
export function formatPrice(amount: number): string {
  return `${new Intl.NumberFormat("en-US").format(amount)}₮`;
}

/** Discount percentage: 379000 → 319000 yields 16 (shown as "-16%") */
export function discountPercent(price: number, compareAtPrice: number | null): number | null {
  if (!compareAtPrice || compareAtPrice <= price) return null;
  return Math.round(((compareAtPrice - price) / compareAtPrice) * 100);
}

/** Human-readable size label — "ONE" is used for one-size products */
export function sizeLabel(size: string): string {
  return size === "ONE" ? "One size" : size;
}
