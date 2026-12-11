import type { BadgeTone } from "@/components/ui/badge";
import { formatDate, formatNumber, formatPrice } from "@/lib/format";

import type { Coupon } from "./types";

/**
 * Купоны бодит төлөв. Backend-д ийм багана байхгүй — огноо, ашиглалтын
 * тооноос энд бодно.
 */
export type CouponState = "disabled" | "expired" | "exhausted" | "scheduled" | "active";

export const COUPON_STATE_META: Record<CouponState, { label: string; tone: BadgeTone }> = {
  disabled: { label: "Идэвхгүй", tone: "neutral" },
  expired: { label: "Хугацаа дууссан", tone: "danger" },
  exhausted: { label: "Хязгаарт хүрсэн", tone: "warning" },
  scheduled: { label: "Хүлээгдэж буй", tone: "info" },
  active: { label: "Идэвхтэй", tone: "success" },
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

/** "20%", "20,000₮", "Хүргэлт үнэгүй" */
export function couponValueText(coupon: Coupon): string {
  switch (coupon.type) {
    case "percent":
      return `${formatNumber(coupon.value)}%`;
    case "fixed":
      return formatPrice(coupon.value);
    default:
      return "Хүргэлт үнэгүй";
  }
}

/** "2026-01-01 → 2026-02-01", "2026-02-01 хүртэл", "Хязгааргүй" */
export function couponPeriodText(coupon: Coupon): string {
  const starts = coupon.startsAt ? formatDate(coupon.startsAt) : null;
  const ends = coupon.endsAt ? formatDate(coupon.endsAt) : null;
  if (starts && ends) return `${starts} → ${ends}`;
  if (starts) return `${starts}-наас`;
  if (ends) return `${ends} хүртэл`;
  return "Хязгааргүй";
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
