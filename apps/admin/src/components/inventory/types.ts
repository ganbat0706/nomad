/**
 * Warehouse, үлдэгдлийн төрлүүд — backend-ийн `core.warehouse.go`,
 * `core.inventory.go`, `core.product.variant.go` моделиудтай 1:1 таарна.
 */

/** core_warehouse */
export type Warehouse = {
  id: string;
  code: string;
  name: string;
  address: string;
  isDefault: boolean;
  createdAt?: string;
  updatedAt?: string;
};

export type OptionValue = {
  id: string;
  value: string;
  hex?: string;
};

export type VariantOptionValue = {
  id: string;
  optionValueId: string;
  optionValue?: OptionValue | null;
};

export type ProductTranslation = {
  locale: string;
  name: string;
};

export type ProductImage = {
  id: string;
  url: string;
  alt: string;
  variantId?: string | null;
};

/** core_product — жагсаалт нь `translations`, `images`-ийг preload хийнэ. */
export type Product = {
  id: string;
  slug: string;
  status?: string;
  translations?: ProductTranslation[] | null;
  images?: ProductImage[] | null;
};

/** core_product_variant */
export type ProductVariant = {
  id: string;
  productId: string;
  sku: string;
  price: number;
  isDisabled: boolean;
  optionValues?: VariantOptionValue[] | null;
  product?: Product | null;
};

/**
 * core_inventory. `availableQuantity` нь багана биш — backend
 * (quantity - reservedQuantity)-гээр бодож өгдөг.
 */
export type InventoryRow = {
  id: string;
  variantId: string;
  warehouseId: string;
  quantity: number;
  reservedQuantity: number;
  availableQuantity: number;
  variant?: ProductVariant | null;
  warehouse?: Warehouse | null;
  updatedAt?: string;
};

/** core_inventory_movement.reason — гараар тохируулахад зөвшөөрөгдөх утгууд. */
export type AdjustReason = "purchase" | "adjust" | "return" | "cancel";

export const ADJUST_REASONS: { value: AdjustReason; label: string }[] = [
  { value: "purchase", label: "Purchases" },
  { value: "adjust", label: "Adjustment" },
  { value: "return", label: "Refund" },
  { value: "cancel", label: "Cancellation" },
];

/** POST /core/inventory/adjust-ийн body. */
export type AdjustInput = {
  variantId: string;
  warehouseId: string;
  delta: number;
  reason: AdjustReason;
  note?: string;
};

/** POST /core/warehouse, PUT /core/warehouse/:id-ийн body. */
export type WarehouseInput = {
  code: string;
  name: string;
  address: string;
  isDefault: boolean;
};
