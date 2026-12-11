import type { BadgeTone } from "@/components/ui/badge";

/**
 * Захиалгын төлөвийн монгол нэр, өнгө. Нэр ба өнгөний логик нь
 * `StatusBadge`-тэй ижил — энд нэмж зурвас/цэгийн класс хэрэгтэй тул
 * самбарын дотоод хүснэгт болгон тусад нь барив.
 */
type StatusMeta = { label: string; tone: BadgeTone };

const ORDER_STATUS: Record<string, StatusMeta> = {
  pending: { label: "Хүлээгдэж буй", tone: "warning" },
  confirmed: { label: "Баталгаажсан", tone: "info" },
  packed: { label: "Савласан", tone: "info" },
  shipped: { label: "Хүргэлтэд гарсан", tone: "info" },
  delivered: { label: "Хүргэгдсэн", tone: "success" },
  cancelled: { label: "Цуцлагдсан", tone: "danger" },
  refunded: { label: "Буцаасан", tone: "danger" },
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
