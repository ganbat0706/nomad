/**
 * Захиалгын домэйн — төрөл, монгол нэрс, төлөвийн шилжилтийн дүрэм.
 * Талбарын нэрс backend-ийн `models.CoreOrder` (camelCase) -тай яг ижил.
 * Шилжилтийн дүрэм нь `core-common/pkg/service/order` дахь
 * `allowedTransitions`-ийн хуулбар — эцсийн шалгалтыг backend хийнэ.
 */

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "packed"
  | "shipped"
  | "delivered"
  | "cancelled"
  | "refunded";

export type OrderPaymentStatus =
  | "unpaid"
  | "pending"
  | "paid"
  | "failed"
  | "refunded";

export type PaymentProvider = "qpay" | "bank_transfer" | "cod";

export type OrderCustomer = {
  id: string;
  email: string;
  phone: string;
  name: string;
  isDisabled: boolean;
};

export type OrderItem = {
  id: string;
  orderId: string;
  variantId: string | null;
  productId: string | null;
  sku: string;
  nameSnapshot: string;
  optionSnapshot: string;
  imageSnapshot: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
};

export type OrderStatusHistory = {
  id: string;
  orderId: string;
  fromStatus: string;
  toStatus: string;
  actor: string;
  note: string;
  createdAt: string;
};

export type OrderPayment = {
  id: string;
  orderId: string;
  provider: string;
  providerInvoiceId: string;
  amount: number;
  status: string;
  paidAt: string | null;
  createdAt: string;
};

export type Order = {
  id: string;
  orderNumber: string;
  customerId: string | null;
  status: string;
  paymentStatus: string;
  fulfillmentStatus: string;
  currency: string;
  subtotal: number;
  discountTotal: number;
  shippingTotal: number;
  grandTotal: number;
  couponCode: string;
  shippingMethodCode: string;
  customerEmail: string;
  receiverName: string;
  receiverPhone: string;
  province: string;
  district: string;
  khoroo: string;
  addressDetail: string;
  note: string;
  reservedUntil: string | null;
  confirmedAt: string | null;
  cancelledAt: string | null;
  createdAt: string;
  updatedAt: string;
  customer?: OrderCustomer | null;
  items?: OrderItem[];
  statusHistory?: OrderStatusHistory[];
  payments?: OrderPayment[];
};

/** Захиалгын төлөвийн монгол нэрс. */
export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: "Хүлээгдэж буй",
  confirmed: "Баталгаажсан",
  packed: "Савласан",
  shipped: "Хүргэлтэд гарсан",
  delivered: "Хүргэгдсэн",
  cancelled: "Цуцлагдсан",
  refunded: "Буцаасан",
};

/** Төлбөрийн төлөвийн монгол нэрс. */
export const PAYMENT_STATUS_LABELS: Record<OrderPaymentStatus, string> = {
  unpaid: "Төлөгдөөгүй",
  pending: "Хүлээгдэж буй",
  paid: "Төлөгдсөн",
  failed: "Амжилтгүй",
  refunded: "Буцаасан",
};

/** Төлбөрийн сувгийн монгол нэрс. */
export const PAYMENT_PROVIDER_LABELS: Record<PaymentProvider, string> = {
  qpay: "QPay",
  bank_transfer: "Дансаар шилжүүлсэн",
  cod: "Бэлнээр (хүргэлтээр)",
};

/** Хүргэлтийн биелэлтийн төлөв. */
export const FULFILLMENT_STATUS_LABELS: Record<string, string> = {
  unfulfilled: "Бэлтгэгдээгүй",
  partial: "Хэсэгчлэн бэлтгэсэн",
  fulfilled: "Бэлтгэгдсэн",
};

/** Жагсаалтын дээд талын шүүлтүүрийн таб. `null` = бүгд. */
export const ORDER_STATUS_TABS: { value: OrderStatus | null; label: string }[] = [
  { value: null, label: "Бүгд" },
  { value: "pending", label: ORDER_STATUS_LABELS.pending },
  { value: "confirmed", label: ORDER_STATUS_LABELS.confirmed },
  { value: "packed", label: ORDER_STATUS_LABELS.packed },
  { value: "shipped", label: ORDER_STATUS_LABELS.shipped },
  { value: "delivered", label: ORDER_STATUS_LABELS.delivered },
  { value: "cancelled", label: ORDER_STATUS_LABELS.cancelled },
];

/** Backend-ийн `allowedTransitions`-ийн хуулбар. */
const ALLOWED_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["packed", "cancelled"],
  packed: ["shipped", "cancelled"],
  shipped: ["delivered", "cancelled"],
  delivered: ["refunded"],
  cancelled: [],
  refunded: [],
};

/** Дараагийн зөвшөөрөгдөх төлөвүүд (цуцлахыг тусад нь товч болгодог). */
export function nextStatuses(status: string): OrderStatus[] {
  return ALLOWED_TRANSITIONS[status as OrderStatus] ?? [];
}

export function canCancel(status: string): boolean {
  return nextStatuses(status).includes("cancelled");
}

export function orderStatusLabel(status: string): string {
  return ORDER_STATUS_LABELS[status as OrderStatus] ?? status;
}

export function paymentStatusLabel(status: string): string {
  return PAYMENT_STATUS_LABELS[status as OrderPaymentStatus] ?? status;
}

export function paymentProviderLabel(provider: string): string {
  return PAYMENT_PROVIDER_LABELS[provider as PaymentProvider] ?? provider;
}

/** Гараар баталгаажуулж болох төлбөр — QPay-г backend хориглодог. */
export function isManuallyConfirmable(payment: OrderPayment): boolean {
  return payment.status === "pending" && payment.provider !== "qpay";
}

/** Захиалгын барааны ширхэгийн нийт тоо. */
export function totalQuantity(items: OrderItem[] | undefined): number {
  return (items ?? []).reduce((sum, item) => sum + item.quantity, 0);
}

/** "Улаанбаатар, Сүхбаатар, 1-р хороо" маягийн хаягийн мөр. */
export function addressLine(parts: (string | null | undefined)[]): string {
  return parts.filter((part) => Boolean(part && part.trim())).join(", ");
}
