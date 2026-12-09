"use client";

import { useId, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";

/**
 * Купон кодын талбар.
 *
 * Backend хараахан байхгүй тул одоогоор бүх кодыг "Хүчингүй код" гэж хариулна.
 * API бэлэн болоход `POST /v1/cart/coupon` дуудаж, хариултаар нь хямдралын
 * мөрийг CartProvider-т нэмнэ — энэ компонентын UI өөрчлөгдөхгүй.
 */
export function CouponField() {
  const id = useId();
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);

  function apply(e: FormEvent) {
    e.preventDefault();
    if (!code.trim()) return;
    setError("Invalid code");
  }

  return (
    <form onSubmit={apply} className="text-sm" noValidate>
      <label htmlFor={id} className="eyebrow block text-muted">
        Discount code
      </label>
      <div className="mt-2 flex">
        <input
          id={id}
          type="text"
          value={code}
          autoComplete="off"
          onChange={(e) => {
            setCode(e.target.value.toUpperCase());
            setError(null);
          }}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          placeholder="NOMAD10"
          className="h-11 min-w-0 flex-1 border border-line-strong bg-paper px-3 text-sm uppercase tracking-wider placeholder:normal-case placeholder:tracking-normal placeholder:text-muted/60 focus:border-ink focus:outline-none"
        />
        <Button type="submit" variant="secondary" size="md" className="h-11 shrink-0 border-l-0 px-4">
          Apply
        </Button>
      </div>
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-2 text-xs text-accent">
          {error}
        </p>
      )}
    </form>
  );
}
