import type { BadgeTone } from "@/components/ui/badge";

/**
 * Order statusийн монгол нэр, өнгө. Name ба өнгөний логик нь
 * `StatusBadge`-тэй ижил — энд нэмж зурвас/цэгийн класс хэрэгтэй тул
 * самбарын дотоод хүснэгт болгон тусад нь барив.
 */
type StatusMeta = { label: string; tone: BadgeTone };

const ORDER_STATUS: Record<string, StatusMeta> = {
  pending: { label: "Pending", tone: "warning" },
  confirmed: { label: "Confirmed", tone: "info" },
  packed: { label: "Packed", tone: "info" },
  shipped: { label: "Shipped", tone: "info" },
  delivered: { label: "Delivered", tone: "success" },
  cancelled: { label: "Cancelled", tone: "danger" },
  refunded: { label: "Refunded", tone: "danger" },
};

/** Өнгөний аяыг дүүргэлтийн класс руу буулгана (зурвас, цэг). */
const TONE_FILL: Record<BadgeTone, string> = {
  neutral: "bg-line-strong",
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-accent",
  info: "bg-info",
};

export function orderStatusLabel(status: string): string {
  return ORDER_STATUS[status]?.label ?? status;
}

export function orderStatusFill(status: string): string {
  return TONE_FILL[ORDER_STATUS[status]?.tone ?? "neutral"];
}
