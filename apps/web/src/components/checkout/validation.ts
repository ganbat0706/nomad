import type { PaymentMethodId, ShippingMethodId } from "@/components/checkout/checkout-data";

export interface CheckoutForm {
  email: string;
  phone: string;
  lastName: string;
  firstName: string;
  recipientPhone: string;
  province: string;
  district: string;
  khoroo: string;
  street: string;
  note: string;
  shippingMethod: ShippingMethodId;
  paymentMethod: PaymentMethodId;
}

export type FieldName = keyof CheckoutForm;
export type FormErrors = Partial<Record<FieldName, string>>;

export const EMPTY_FORM: CheckoutForm = {
  email: "",
  phone: "",
  lastName: "",
  firstName: "",
  recipientPhone: "",
  province: "",
  district: "",
  khoroo: "",
  street: "",
  note: "",
  shippingMethod: "city",
  paymentMethod: "qpay",
};

/** Формын талбаруудын DOM id — эхний алдаатай талбар руу фокус шилжүүлэхэд */
export function fieldId(name: FieldName): string {
  return `checkout-${name}`;
}

/** Дэлгэц дээрх дараалал — эхний алдааг энэ дарааллаар олно */
const FIELD_ORDER: FieldName[] = [
  "email",
  "phone",
  "lastName",
  "firstName",
  "recipientPhone",
  "province",
  "district",
  "khoroo",
  "street",
  "shippingMethod",
  "paymentMethod",
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Монголын гар утасны дугаар — зай, зураасыг үл тоон 8 орон */
export function isValidPhone(value: string): boolean {
  return /^\d{8}$/.test(value.replace(/[\s-]/g, ""));
}

export function validate(form: CheckoutForm): FormErrors {
  const errors: FormErrors = {};
  const needsAddress = form.shippingMethod !== "pickup";

  if (!form.email.trim()) errors.email = "Required";
  else if (!EMAIL_RE.test(form.email.trim())) errors.email = "Enter a valid email";

  if (!form.phone.trim()) errors.phone = "Required";
  else if (!isValidPhone(form.phone)) errors.phone = "Phone number must be 8 digits";

  if (!form.lastName.trim()) errors.lastName = "Required";
  if (!form.firstName.trim()) errors.firstName = "Required";

  if (form.recipientPhone.trim() && !isValidPhone(form.recipientPhone)) {
    errors.recipientPhone = "Phone number must be 8 digits";
  }

  if (needsAddress) {
    if (!form.province) errors.province = "Required";
    if (!form.district.trim()) errors.district = "Required";
    if (!form.khoroo.trim()) errors.khoroo = "Required";
    if (!form.street.trim()) errors.street = "Required";
  }

  return errors;
}

export function firstErrorField(errors: FormErrors): FieldName | undefined {
  return FIELD_ORDER.find((name) => errors[name]);
}
