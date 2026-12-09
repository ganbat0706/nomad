import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { CheckoutView } from "@/components/checkout/checkout-view";

export const metadata: Metadata = {
  title: "Checkout",
  robots: { index: false },
};

export default function CheckoutPage() {
  return (
    <div className="container-page py-10 md:py-16">
      <div className="flex flex-wrap items-baseline justify-between gap-4">
        <h1 className="font-display text-3xl tracking-tight md:text-4xl">Checkout</h1>
        <Link
          href="/cart"
          className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.1em] text-muted transition-colors hover:text-ink"
        >
          <ArrowLeft className="size-3.5" aria-hidden />
          Back to cart
        </Link>
      </div>
      <div className="mt-8 md:mt-12">
        <CheckoutView />
      </div>
    </div>
  );
}
