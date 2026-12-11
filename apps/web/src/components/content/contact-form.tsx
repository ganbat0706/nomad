"use client";

import { useState, type FormEvent } from "react";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/content/form-field";

const subjects = [
  { value: "order", label: "About my order" },
  { value: "return", label: "Returns & exchanges" },
  { value: "product", label: "Product & sizing advice" },
  { value: "wholesale", label: "Wholesale & collaborations" },
  { value: "other", label: "Other" },
];

type Errors = Partial<Record<"name" | "email" | "phone" | "message", string>>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function validate(data: FormData): Errors {
  const errors: Errors = {};
  const name = String(data.get("name") ?? "").trim();
  const email = String(data.get("email") ?? "").trim();
  const phone = String(data.get("phone") ?? "").trim();
  const message = String(data.get("message") ?? "").trim();

  if (!name) errors.name = "Please enter your name.";
  if (!email) errors.email = "Please enter your email address.";
  else if (!EMAIL_RE.test(email)) errors.email = "That email address doesn't look right.";
  if (phone && phone.replace(/\D/g, "").length < 8) errors.phone = "Phone number must have at least 8 digits.";
  if (message.length < 10) errors.message = "Message must be at least 10 characters.";
  return errors;
}

/**
 * Холбоо барих форм. Одоогоор backend байхгүй тул илгээхэд зөвхөн амжилттай
 * төлөв харуулна — хожим энд `POST /v1/contact` дуудагдана.
 */
export function ContactForm() {
  const [errors, setErrors] = useState<Errors>({});
  const [sent, setSent] = useState(false);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const found = validate(new FormData(event.currentTarget));
    setErrors(found);
    if (Object.keys(found).length === 0) setSent(true);
  }

  if (sent) {
    return (
      <div role="status" className="border border-line bg-ivory p-8 md:p-10">
        <CheckCircle2 aria-hidden className="size-8 text-success" />
        <h2 className="mt-4 font-display text-xl font-bold tracking-tight">Message received</h2>
        <p className="mt-3 text-sm leading-relaxed text-muted md:text-base">
          Thanks. We reply by email within 24 hours on business days. If it&apos;s urgent,
          give us a call.
        </p>
        <Button variant="secondary" size="sm" className="mt-6" onClick={() => setSent(false)}>
          Send another message
        </Button>
      </div>
    );
  }

  const invalid = (key: keyof Errors) => ({
    "aria-invalid": Boolean(errors[key]),
    "aria-describedby": errors[key] ? `${key}-error` : undefined,
  });

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6">
      <div className="grid gap-6 sm:grid-cols-2">
        <Field id="name" label="Name" required error={errors.name}>
          <Input id="name" name="name" autoComplete="name" placeholder="Bold" {...invalid("name")} />
        </Field>
        <Field id="phone" label="Phone" error={errors.phone}>
          <Input id="phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="9900 0000" {...invalid("phone")} />
        </Field>
      </div>
      <Field id="email" label="Email" required error={errors.email}>
        <Input id="email" name="email" type="email" autoComplete="email" placeholder="bold@example.mn" {...invalid("email")} />
      </Field>
      <Field id="subject" label="Subject" required>
        <Select id="subject" name="subject" defaultValue="order">
          {subjects.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </Select>
      </Field>
      <Field id="message" label="Message" required error={errors.message}>
        <Textarea
          id="message"
          name="message"
          placeholder="Include your order number and we can get back to you faster."
          {...invalid("message")}
        />
      </Field>
      <Button type="submit" size="lg" className="w-full sm:w-auto">
        Send
      </Button>
    </form>
  );
}
