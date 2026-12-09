import { site } from "@/lib/site";

/**
 * Захиалгын формын тогтмол өгөгдөл.
 * Backend холбогдоход хүргэлтийн арга, төлбөрийн арга нь `/v1/checkout/options`-оос
 * ирнэ — бүтцийг нь тэр хариулттай тохируулж бичсэн.
 */

export const ULAANBAATAR = "Ulaanbaatar";

export const UB_DISTRICTS = [
  "Baganuur",
  "Bagakhangai",
  "Bayangol",
  "Bayanzurkh",
  "Chingeltei",
  "Khan-Uul",
  "Nalaikh",
  "Songinokhairkhan",
  "Sukhbaatar",
] as const;

export const AIMAGS = [
  "Arkhangai",
  "Bayan-Olgii",
  "Bayankhongor",
  "Bulgan",
  "Darkhan-Uul",
  "Dornod",
  "Dornogovi",
  "Dundgovi",
  "Govi-Altai",
  "Govisumber",
  "Khentii",
  "Khovd",
  "Khuvsgul",
  "Omnogovi",
  "Orkhon",
  "Selenge",
  "Sukhbaatar",
  "Tuv",
  "Uvs",
  "Uvurkhangai",
  "Zavkhan",
] as const;

export const PROVINCES = [ULAANBAATAR, ...AIMAGS] as const;

export type ShippingMethodId = "city" | "regional" | "pickup";
export type PaymentMethodId = "qpay" | "bank" | "cod";

export interface ShippingMethod {
  id: ShippingMethodId;
  name: string;
  description: string;
  fee: number;
}

export const SHIPPING_METHODS: ShippingMethod[] = [
  { id: "city", name: "City delivery", description: "Ulaanbaatar, 1–2 days", fee: 8_000 },
  { id: "regional", name: "Countryside delivery", description: "Provinces and soums, 3–5 days", fee: 15_000 },
  { id: "pickup", name: "Store pickup", description: site.address, fee: 0 },
];

export const PAYMENT_METHODS: { id: PaymentMethodId; name: string; description: string }[] = [
  { id: "qpay", name: "QPay (scan QR)", description: "Scan the QR code with your banking app" },
  { id: "bank", name: "Bank transfer", description: "Confirmed once the transfer is received" },
  { id: "cod", name: "Cash on delivery", description: "Pay the courier on delivery" },
];

/** Дансаар шилжүүлэх үед харуулах мэдээлэл. Тохиргоо backend-ээс ирнэ. */
export const BANK_DETAILS = {
  bank: "Khan Bank",
  account: "5000 123 456",
  holder: "Nomad Project LLC",
};

/**
 * Хүргэлтийн төлбөр. Үнэгүй хүргэлтийн босго зөвхөн хотын хүргэлтэд үйлчилнэ —
 * орон нутгийн тээврийн зардал босгоос үл хамаарна.
 */
export function shippingCost(method: ShippingMethodId, subtotal: number): number {
  if (method === "pickup") return 0;
  if (method === "city") return subtotal >= site.freeShippingAbove ? 0 : SHIPPING_METHODS[0].fee;
  return SHIPPING_METHODS[1].fee;
}

/** Хотын хүргэлт зөвхөн Улаанбаатарт, орон нутгийн хүргэлт зөвхөн аймагт боломжтой */
export function isShippingAvailable(method: ShippingMethodId, province: string): boolean {
  if (method === "pickup" || province === "") return true;
  return method === "city" ? province === ULAANBAATAR : province !== ULAANBAATAR;
}

/** Захиалгын дугаар — backend бэлэн болоход серверээс ирнэ */
export function generateOrderNumber(): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let suffix = "";
  for (let i = 0; i < 6; i++) suffix += alphabet[Math.floor(Math.random() * alphabet.length)];
  return `NOMAD-${suffix}`;
}
