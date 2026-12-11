"use client";

import { useState, type FormEvent } from "react";
import { Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/content/form-field";
import { TrackingResult, type TrackingOrder } from "@/components/content/tracking-result";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Backend холбогдтол харуулах жишээ захиалга */
function sampleOrder(number: string): TrackingOrder {
  return {
    number,
    placedAt: "2026-12-06",
    step: 2,
    carrier: "REDLINE courier (Ulaanbaatar)",
    estimate: "2026-12-09, 14:00 – 18:00",
    items: [
      { name: "REDLINE Heavyweight Hoodie", variant: "Black · L", qty: 1, price: 289_000 },
      { name: "Essential Boxy Tee", variant: "Cream · M", qty: 2, price: 129_000 },
    ],
  };
}

/**
 * Захиалга хөөх форм. Илгээхэд энд `GET /v1/orders/track/:number?contact=...`
 * дуудагдана; одоогоор аль ч дугаарт жишээ үр дүн буцаана.
 */
export function TrackingForm() {
  const [errors, setErrors] = useState<{ number?: string; contact?: string }>({});
  const [order, setOrder] = useState<TrackingOrder | null>(null);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const number = String(data.get("number") ?? "").trim().replace(/^#/, "");
    const contact = String(data.get("contact") ?? "").trim();

    const found: typeof errors = {};
    if (number.length < 4) found.number = "Order number must be at least 4 characters.";
    const isPhone = contact.replace(/\D/g, "").length >= 8 && !contact.includes("@");
    if (!contact) found.contact = "Please enter your email or phone number.";
    else if (!isPhone && !EMAIL_RE.test(contact)) found.contact = "Enter a valid email address or an 8-digit phone number.";

    setErrors(found);
    setOrder(Object.keys(found).length === 0 ? sampleOrder(number.toUpperCase()) : null);
  }

  return (
    <div className="space-y-10">
      <form onSubmit={onSubmit} noValidate className="space-y-6">
        <div className="grid gap-6 sm:grid-cols-2">
          <Field id="number" label="Order number" required error={errors.number}>
            <Input
              id="number"
              name="number"
              placeholder="NMD-240912"
              autoComplete="off"
              aria-invalid={Boolean(errors.number)}
              aria-describedby={errors.number ? "number-error" : "number-hint"}
            />
            <p id="number-hint" className="mt-2 text-xs text-muted">
              You&apos;ll find it in your order confirmation email.
            </p>
          </Field>
          <Field id="contact" label="Email or phone" required error={errors.contact}>
            <Input
              id="contact"
              name="contact"
              placeholder="bold@example.mn or 9900 0000"
              autoComplete="email"
              aria-invalid={Boolean(errors.contact)}
              aria-describedby={errors.contact ? "contact-error" : undefined}
            />
          </Field>
        </div>
        <Button type="submit" size="lg" className="w-full sm:w-auto">
          Track
        </Button>
      </form>

      <p className="flex items-start gap-2 text-xs leading-relaxed text-muted">
        <Info aria-hidden className="mt-0.5 size-3.5 shrink-0" />
        Demo mode: the order system isn&apos;t connected yet, so any order number returns a sample result.
      </p>

      {order ? <TrackingResult order={order} /> : null}
    </div>
  );
}
