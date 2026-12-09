import type { Metadata } from "next";
import { Suspense } from "react";
import { Mail, PackageCheck, Truck } from "lucide-react";
import { site } from "@/lib/site";
import { ButtonLink } from "@/components/ui/button";
import { OrderNumber, OrderNumberSkeleton } from "@/components/checkout/success-view";

export const metadata: Metadata = {
  title: "Order confirmed",
  robots: { index: false },
};

const STEPS = [
  {
    icon: Mail,
    title: "Confirmation",
    text: "Your order details will arrive in your inbox within a few minutes.",
  },
  {
    icon: PackageCheck,
    title: "Packing",
    text: "We pack your order and hand it to the courier within 24 hours.",
  },
  {
    icon: Truck,
    title: "Delivery",
    text: "Arrives in 1–2 days in Ulaanbaatar, 3–5 days in the countryside.",
  },
];

export default function CheckoutSuccessPage() {
  return (
    <div className="container-page py-20 md:py-28">
      <div className="mx-auto max-w-2xl text-center">
        <p className="eyebrow text-muted">Thank you!</p>
        <h1 className="mt-4 font-display text-4xl tracking-tight md:text-6xl">
          Your order is
          <br />
          confirmed
        </h1>
        <p className="mx-auto mt-6 max-w-md text-sm text-muted md:text-base">
          Thank you for choosing {site.name}. You can track your order with the number below.
        </p>

        <div className="mt-10">
          <Suspense fallback={<OrderNumberSkeleton />}>
            <OrderNumber />
          </Suspense>
        </div>

        <ol className="mt-16 grid gap-8 border-t border-line pt-12 text-left sm:grid-cols-3">
          {STEPS.map((step, i) => (
            <li key={step.title}>
              <div className="flex items-center gap-3">
                <step.icon className="size-5" aria-hidden />
                <span className="text-xs text-muted">0{i + 1}</span>
              </div>
              <h2 className="mt-3 text-sm font-medium">{step.title}</h2>
              <p className="mt-1.5 text-xs leading-relaxed text-muted">{step.text}</p>
            </li>
          ))}
        </ol>

        <div className="mt-14 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <ButtonLink href="/tracking" variant="secondary" size="lg" className="w-full sm:w-auto">
            Track order
          </ButtonLink>
          <ButtonLink href="/collections" size="lg" className="w-full sm:w-auto">
            Continue shopping
          </ButtonLink>
        </div>

        <p className="mt-10 text-xs text-muted">
          Questions? Call us at{" "}
          <a href={`tel:${site.phone.replace(/\s/g, "")}`} className="underline underline-offset-2 hover:text-ink">
            {site.phone}
          </a>
          .
        </p>
      </div>
    </div>
  );
}
