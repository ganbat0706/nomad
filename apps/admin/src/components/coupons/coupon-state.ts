import type { BadgeTone } from "@/components/ui/badge";
import { formatDate, formatNumber, formatPrice } from "@/lib/format";

import type { Coupon } from "./types";

/**
 * Couponы бодит төлөв. Backend-д ийм багана байхгүй — огноо, ашиглалтын
 * тооноос энд бодно.
 */
export type CouponState = "disabled" | "expired" | "exhausted" | "scheduled" | "active";

export const COUPON_STATE_META: Record<CouponState, { label: string; tone: BadgeTone }> = {
  disabled: { label: "Inactive", tone: "neutral" },
  expired: { label: "Expired", tone: "danger" },
  exhausted: { label: "Limit reached", tone: "warning" },
  scheduled: { label: "Pending", tone: "info" },
  active: { label: "Active", tone: "success" },
};

export function couponState(coupon: Coupon, now: number = Date.now()): CouponState {
  if (coupon.isDisabled) return "disabled";
  const ends = toTime(coupon.endsAt);
  if (ends !== null && ends < now) return "expired";
  if (coupon.usageLimit > 0 && coupon.usedCount >= coupon.usageLimit) return "exhausted";
  const starts = toTime(coupon.startsAt);
  if (starts !== null && starts > now) return "scheduled";
  return "active";
}

/** "20%", "20,000₮", "Free shipping" */
export function couponValueText(coupon: Coupon): string {
  switch (coupon.type) {
    case "percent":
      return `${formatNumber(coupon.value)}%`;
    case "fixed":
      return formatPrice(coupon.value);
    default:
      return "Free shipping";
  }
}

/** "2026-01-01 → 2026-02-01", "2026-02-01 хүртэл", "Unlimited" */
export function couponPeriodText(coupon: Coupon): string {
  const starts = coupon.startsAt ? formatDate(coupon.startsAt) : null;
  const ends = coupon.endsAt ? formatDate(coupon.endsAt) : null;
  if (starts && ends) return `${starts} → ${ends}`;
  if (starts) return `from ${starts}`;
  if (ends) return `until ${ends}`;
  return "Unlimited";
}

/** "3 / 100" эсвэл "3 / ∞" */
export function couponUsageText(coupon: Coupon): string {
  const limit = coupon.usageLimit > 0 ? formatNumber(coupon.usageLimit) : "∞";
  return `${formatNumber(coupon.usedCount)} / ${limit}`;
}

function toTime(value: string | null | undefined): number | null {
  if (!value) return null;
  const time = new Date(value).getTime();
  return Number.isNaN(time) ? null : time;
}
