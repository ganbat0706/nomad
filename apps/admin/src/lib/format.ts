/**
 * Totalлэг форматлагчид. Сервер болон браузер дээр ижил үр дүн гаргахын тулд
 * цагийн бүсийг тогтмол өгнө — эс бөгөөс hydration зөрүү үүснэ.
 */
const TIME_ZONE = "Asia/Ulaanbaatar";

/** 289000 → "289,000₮" */
export function formatPrice(amount: number | null | undefined): string {
  if (amount === null || amount === undefined || Number.isNaN(amount)) return "—";
  return `${new Intl.NumberFormat("en-US").format(amount)}₮`;
}

/** 12500 → "12,500" */
export function formatNumber(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) return "—";
  return new Intl.NumberFormat("en-US").format(value);
}

/** ISO огноо → "2026-12-09" */
export function formatDate(value: string | Date | null | undefined): string {
  const date = toDate(value);
  if (!date) return "—";
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

/** ISO огноо → "2026-12-09 14:30" */
export function formatDateTime(value: string | Date | null | undefined): string {
  const date = toDate(value);
  if (!date) return "—";
  const time = new Intl.DateTimeFormat("en-GB", {
    timeZone: TIME_ZONE,
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
  return `${formatDate(date)} ${time}`;
}

function toDate(value: string | Date | null | undefined): Date | null {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}
