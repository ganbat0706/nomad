/**
 * Хэрэглэгчийн домэйн. Талбарууд backend-ийн `models.CoreCustomer`,
 * `models.CoreAddress`-тай яг ижил (camelCase).
 * Хэрэглэгчийг устгадаггүй — зөвхөн `isDisabled`-оор хаадаг.
 */

export type CustomerAddress = {
  id: string;
  customerId: string;
  receiverName: string;
  phone: string;
  province: string;
  district: string;
  khoroo: string;
  detail: string;
  isDefault: boolean;
  createdAt: string;
};

export type Customer = {
  id: string;
  email: string;
  phone: string;
  name: string;
  locale: string;
  emailVerifiedAt: string | null;
  lastLoginAt: string | null;
  isDisabled: boolean;
  addresses?: CustomerAddress[];
  createdAt: string;
  updatedAt: string;
};

/** Хэрэглэгчийн төлөвийн монгол нэрс. */
export const CUSTOMER_STATUS_LABELS = {
  active: "Идэвхтэй",
  disabled: "Хаагдсан",
} as const;

export function customerStatusLabel(isDisabled: boolean): string {
  return isDisabled ? CUSTOMER_STATUS_LABELS.disabled : CUSTOMER_STATUS_LABELS.active;
}

/** Нэр хоосон байж болно — и-мэйлээр орлуулна. */
export function customerDisplayName(customer: {
  name: string;
  email: string;
}): string {
  return customer.name.trim() || customer.email;
}

/** Хайлтын талбарууд — backend нэг удаад нэг талбараар шүүнэ. */
export const CUSTOMER_SEARCH_FIELDS = [
  { value: "email", label: "И-мэйл" },
  { value: "name", label: "Нэр" },
  { value: "phone", label: "Утас" },
] as const;

export type CustomerSearchField = (typeof CUSTOMER_SEARCH_FIELDS)[number]["value"];
