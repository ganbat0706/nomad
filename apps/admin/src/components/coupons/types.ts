/** Хөнгөлөлтийн төрлүүд — backend-ийн `core.coupon.go`-той ижил. */
export type CouponType = "percent" | "fixed" | "free_shipping";

/**
 * core_coupon. `usedCount`-ыг дэлгүүр өөрөө хөтөлдөг тул админаас илгээхгүй.
 * `usageLimit` 0 = хязгааргүй.
 */
export type Coupon = {
  id: string;
  code: string;
  type: CouponType;
  value: number;
  minSubtotal: number;
  startsAt: string | null;
  endsAt: string | null;
  usageLimit: number;
  usedCount: number;
  isDisabled: boolean;
  createdAt?: string;
  updatedAt?: string;
};

/** POST /core/coupon, PUT /core/coupon/:id-ийн body. */
export type CouponInput = {
  code: string;
  type: CouponType;
  value: number;
  minSubtotal: number;
  startsAt: string | null;
  endsAt: string | null;
  usageLimit: number;
  isDisabled: boolean;
};

export const COUPON_TYPES: { value: CouponType; label: string }[] = [
  { value: "percent", label: "Percent" },
  { value: "fixed", label: "Fixed amount" },
  { value: "free_shipping", label: "Free shipping" },
];

export function couponTypeLabel(type: CouponType | string): string {
  return COUPON_TYPES.find((item) => item.value === type)?.label ?? type;
}
