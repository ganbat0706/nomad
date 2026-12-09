"use client";

import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { useCart } from "@/components/cart/cart-provider";
import { CartLineItem } from "@/components/cart/cart-line-item";
import { CartLinesSkeleton, CartTotals } from "@/components/cart/cart-totals";
import { FreeShippingBar } from "@/components/cart/free-shipping-bar";
import { CouponField } from "@/components/cart/coupon-field";
import { ButtonLink } from "@/components/ui/button";

/**
 * /cart хуудасны client хэсэг. Сагс хоосон эсэх нь зөвхөн браузер дээр мэдэгдэх тул
 * хоосон үед харуулах санал болгох бараануудыг сервер талаас `suggestions` гэж
 * бэлэн render-лээд дамжуулна — каталогийн өгөгдөл client bundle-д орохгүй.
 */
export function CartView({ suggestions }: { suggestions: ReactNode }) {
  const { lines, itemCount, subtotal, shipping, total, freeShippingRemaining, isHydrating } = useCart();

  if (isHydrating) {
    return (
      <div className="grid gap-10 lg:grid-cols-[1fr_380px] lg:gap-16">
        <CartLinesSkeleton rows={2} wide />
        <div className="h-64 animate-pulse bg-line/40" aria-hidden />
      </div>
    );
  }

  if (lines.length === 0) {
    return (
      <div>
        <div className="border-y border-line py-16 text-center md:py-24">
          <p className="font-display text-xl tracking-tight md:text-2xl">Your cart is empty</p>
          <p className="mx-auto mt-3 max-w-sm text-sm text-muted">
            You haven&apos;t picked anything yet. Start with the new collection.
          </p>
          <ButtonLink href="/collections" size="lg" className="mt-8">
            Continue shopping
          </ButtonLink>
        </div>
        <section className="pt-16 md:pt-24" aria-labelledby="cart-suggestions">
          <h2 id="cart-suggestions" className="font-display text-lg tracking-tight md:text-xl">
            You may also like
          </h2>
          <div className="mt-8">{suggestions}</div>
        </section>
      </div>
    );
  }

  return (
    <div className="grid items-start gap-10 lg:grid-cols-[1fr_380px] lg:gap-16">
      <section aria-label="Items in your cart">
        <FreeShippingBar remaining={freeShippingRemaining} className="border-b border-line pb-4" />
        <ul className="divide-y divide-line border-b border-line">
          {lines.map((line) => (
            <CartLineItem key={line.key} line={line} variant="wide" />
          ))}
        </ul>
        <ButtonLink href="/collections" variant="ghost" size="sm" className="mt-6 -ml-4">
          Continue shopping
        </ButtonLink>
      </section>

      <aside className="border border-line bg-paper p-6 lg:sticky lg:top-24" aria-label="Order summary">
        <h2 className="font-display text-base tracking-tight">
          Summary <span className="ml-1 text-sm font-normal text-muted">({itemCount} {itemCount === 1 ? "item" : "items"})</span>
        </h2>
        <CartTotals subtotal={subtotal} shipping={shipping} total={total} className="mt-6" />
        <p className="mt-2 text-[11px] text-muted">
          Final shipping cost is calculated at checkout based on the delivery method you choose.
        </p>
        <div className="mt-6 border-t border-line pt-6">
          <CouponField />
        </div>
        <ButtonLink href="/checkout" size="lg" className="mt-6 w-full">
          Checkout
          <ArrowRight className="size-4" aria-hidden />
        </ButtonLink>
      </aside>
    </div>
  );
}
