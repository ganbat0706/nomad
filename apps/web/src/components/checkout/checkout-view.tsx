"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Lock } from "lucide-react";
import { useCart } from "@/components/cart/cart-provider";
import { Button } from "@/components/ui/button";
import { CartLinesSkeleton } from "@/components/cart/cart-totals";
import { ContactSection } from "@/components/checkout/contact-section";
import { AddressSection } from "@/components/checkout/address-section";
import { ShippingSection } from "@/components/checkout/shipping-section";
import { PaymentSection } from "@/components/checkout/payment-section";
import { OrderSummary } from "@/components/checkout/order-summary";
import {
  ULAANBAATAR,
  generateOrderNumber,
  isShippingAvailable,
  shippingCost,
} from "@/components/checkout/checkout-data";
import {
  EMPTY_FORM,
  fieldId,
  firstErrorField,
  validate,
  type CheckoutForm,
  type FieldName,
  type FormErrors,
} from "@/components/checkout/validation";

/** Backend-ийг орлох түр хүлээлт — бодит дуудлагын хариу ирэх мэдрэмжийг өгнө */
const FAKE_SUBMIT_MS = 1_500;

export function CheckoutView() {
  const router = useRouter();
  const { lines, itemCount, subtotal, isHydrating, clear } = useCart();
  const [form, setForm] = useState<CheckoutForm>(EMPTY_FORM);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  // Захиалга амжилттай болж сагсыг хоослоход доорх "хоосон бол /cart" шилжилт
  // ажиллахгүй байх ёстой — тийм учраас ref-ээр тэмдэглэнэ.
  const placedRef = useRef(false);

  useEffect(() => {
    if (!isHydrating && lines.length === 0 && !placedRef.current) router.replace("/cart");
  }, [isHydrating, lines.length, router]);

  const shipping = shippingCost(form.shippingMethod, subtotal);
  const total = subtotal + shipping;

  function onChange(name: FieldName, value: string) {
    setForm((prev) => {
      const next = { ...prev, [name]: value } as CheckoutForm;
      if (name === "province") {
        // Хот ↔ аймаг солигдоход дүүрэг/сумын утга хүчингүй болно,
        // хүргэлтийн арга ч тухайн бүс нутагт боломжтой руугаа шилжинэ
        const wasUb = prev.province === ULAANBAATAR;
        const isUb = value === ULAANBAATAR;
        if (wasUb !== isUb) next.district = "";
        if (!isShippingAvailable(next.shippingMethod, value)) {
          next.shippingMethod = isUb ? "city" : "regional";
        }
      }
      return next;
    });
    setErrors((prev) => (prev[name] ? { ...prev, [name]: undefined } : prev));
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (submitting) return;

    const nextErrors = validate(form);
    const first = firstErrorField(nextErrors);
    if (first) {
      setErrors(nextErrors);
      document.getElementById(fieldId(first))?.focus();
      return;
    }

    setSubmitting(true);
    // Энд backend-ийн `POST /v1/checkout` дуудагдана: { contact, address,
    // shippingMethod, paymentMethod, lines } илгээж, хариултаас захиалгын
    // дугаар болон QPay QR-ийг авна. Одоогоор түр хүлээгээд дугаар үүсгэнэ.
    await new Promise((resolve) => setTimeout(resolve, FAKE_SUBMIT_MS));
    const orderNumber = generateOrderNumber();
    placedRef.current = true;
    clear();
    router.push(`/checkout/success?order=${orderNumber}`);
  }

  if (isHydrating) {
    return (
      <div className="grid gap-10 lg:grid-cols-[1fr_400px] lg:gap-16">
        <div className="space-y-4 animate-pulse" aria-hidden>
          <div className="h-5 w-40 bg-line/60" />
          <div className="h-12 bg-line/40" />
          <div className="h-12 bg-line/40" />
        </div>
        <CartLinesSkeleton rows={2} />
      </div>
    );
  }

  if (lines.length === 0) return null;

  return (
    <form onSubmit={onSubmit} noValidate aria-busy={submitting}>
      <div className="grid items-start gap-10 lg:grid-cols-[1fr_400px] lg:gap-16">
        <div className="order-2 space-y-10 lg:order-1">
          <ContactSection form={form} errors={errors} onChange={onChange} />
          <AddressSection form={form} errors={errors} onChange={onChange} />
          <ShippingSection form={form} errors={errors} onChange={onChange} subtotal={subtotal} />
          <PaymentSection form={form} errors={errors} onChange={onChange} total={total} />

          <div className="border-t border-line pt-8">
            <Button type="submit" size="lg" disabled={submitting} className="w-full sm:w-auto sm:min-w-72">
              {submitting ? (
                <>
                  <Loader2 className="size-4 animate-spin" aria-hidden />
                  Placing order…
                </>
              ) : (
                <>
                  <Lock className="size-3.5" aria-hidden />
                  Place order
                </>
              )}
            </Button>
            <p className="mt-3 text-xs text-muted">
              By placing your order you agree to our{" "}
              <a href="/shipping-returns" className="underline underline-offset-2 hover:text-ink">
                shipping and returns policy
              </a>
              .
            </p>
          </div>
        </div>

        <div className="order-1 lg:order-2">
          <OrderSummary
            lines={lines}
            itemCount={itemCount}
            subtotal={subtotal}
            shipping={shipping}
            total={total}
          />
        </div>
      </div>
    </form>
  );
}
