import type { Metadata } from "next";
import { site } from "@/lib/site";
import { formatPrice } from "@/lib/format";
import { PageHero } from "@/components/content/page-hero";
import { InfoTable } from "@/components/content/info-table";
import { CtaBand } from "@/components/content/cta-band";

export const metadata: Metadata = {
  title: "Shipping & Returns",
  description:
    "REDLINE shipping zones, prices and delivery times; free shipping over 250,000₮; 14-day returns, exchange process and refund timelines.",
};

const threshold = formatPrice(site.freeShippingAbove);

const shippingRows = [
  ["Ulaanbaatar", "8,000₮", "1–2 business days", `Free over ${threshold}`],
  ["Province center", "15,000₮", "3–5 business days", `7,500₮ over ${threshold}`],
  ["Soum / rural", "15,000₮", "5–7 business days", `7,500₮ over ${threshold}`],
  ["Store pickup", "Free", "Same day (UB) / 2–3 days (Darkhan)", "—"],
];

const refundRows = [
  ["QPay", "Back to the account you paid from", "1–3 business days after inspection"],
  ["Bank transfer", "To the account you specify", "1–3 business days after inspection"],
  ["Card (online)", "Back to the same card", "3–7 business days (depends on your bank)"],
  ["Cash (on delivery)", "Bank transfer or cash in store", "1–3 business days"],
];

const returnConditions = [
  "Let us know within 14 days of receiving the item.",
  "Unworn, unwashed, and free of odours (perfume, smoke).",
  "Brand hang tags still attached and original packaging intact.",
  "Order number or proof of purchase included.",
  "Socks and underwear can only be returned with the packaging unopened.",
  "Items marked \"Final sale\" cannot be returned or exchanged.",
];

const exchangeSteps = [
  { title: "Tell us", text: `Reach us via the contact page, ${site.email} or ${site.phone} with your order number and the size or colour you'd like instead.` },
  { title: "Stock check", text: "If the size you want is in stock, we confirm within 1 business day. If not, you can pick a different item or get a refund." },
  { title: "Swap", text: "Bring the item to a store, or our courier collects it and hands over the new one at the same time. Exchange delivery is free in Ulaanbaatar and 7,500₮ to the countryside." },
];

export default function ShippingReturnsPage() {
  return (
    <>
      <PageHero
        eyebrow="Policies"
        title="Shipping & Returns."
        lead={`1–2 days in Ulaanbaatar, free on orders over ${threshold}. Not right? Return it within 14 days.`}
      />

      <div className="container-page space-y-24 py-16 md:py-24">
        <section aria-labelledby="shipping-title" className="grid gap-8 md:grid-cols-12">
          <div className="md:col-span-4">
            <p className="eyebrow text-muted">01</p>
            <h2 id="shipping-title" className="mt-2 font-display text-2xl font-bold tracking-tight md:text-3xl">
              Shipping
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-muted">
              Orders placed before 14:00 are packed the same day. You&apos;ll get a text and an
              email as soon as it ships; countryside orders include the carrier tracking number.
            </p>
          </div>
          <div className="md:col-span-8">
            <InfoTable
              caption="Shipping zones, prices and delivery times"
              columns={["Zone", "Price", "Delivery time", "Free shipping"]}
              rows={shippingRows}
            />
            <p className="mt-4 text-xs text-muted">
              Delivery times count from the day payment is confirmed. Bad weather and public
              holidays can add 1–2 days.
            </p>
          </div>
        </section>

        <section aria-labelledby="returns-title" className="grid gap-8 border-t border-line pt-16 md:grid-cols-12">
          <div className="md:col-span-4">
            <p className="eyebrow text-muted">02</p>
            <h2 id="returns-title" className="mt-2 font-display text-2xl font-bold tracking-tight md:text-3xl">
              Return conditions
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-muted">
              Sometimes it just doesn&apos;t work out. Meet the conditions below and we&apos;ll take
              it back, no questions asked.
            </p>
          </div>
          <ul className="space-y-3 md:col-span-8">
            {returnConditions.map((item, i) => (
              <li key={item} className="flex gap-4 border-b border-line pb-3 text-sm leading-relaxed md:text-base">
                <span className="font-display text-xs text-muted tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                {item}
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="exchange-title" className="grid gap-8 border-t border-line pt-16 md:grid-cols-12">
          <div className="md:col-span-4">
            <p className="eyebrow text-muted">03</p>
            <h2 id="exchange-title" className="mt-2 font-display text-2xl font-bold tracking-tight md:text-3xl">
              Exchange process
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-muted">
              Swapping a size or colour is faster than a return — three steps.
            </p>
          </div>
          <ol className="grid gap-6 sm:grid-cols-3 md:col-span-8">
            {exchangeSteps.map((step, i) => (
              <li key={step.title} className="border-t border-ink pt-4">
                <span className="font-display text-sm text-muted">0{i + 1}</span>
                <h3 className="mt-2 font-semibold">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{step.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="refund-title" className="grid gap-8 border-t border-line pt-16 md:grid-cols-12">
          <div className="md:col-span-4">
            <p className="eyebrow text-muted">04</p>
            <h2 id="refund-title" className="mt-2 font-display text-2xl font-bold tracking-tight md:text-3xl">
              Refunds
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-muted">
              Once we receive and inspect the returned item, we refund you by the same method
              you paid with. Shipping fees are non-refundable (unless the item was faulty or
              we sent the wrong one).
            </p>
          </div>
          <div className="md:col-span-8">
            <InfoTable caption="Refund timelines" columns={["Payment method", "Refunded to", "Timeline"]} rows={refundRows} />
          </div>
        </section>
      </div>

      <CtaBand
        title="Need a return or exchange?"
        text="Have your order number ready and get in touch. We reply within 24 hours on business days."
        primary={{ href: "/contact", label: "Contact" }}
        secondary={{ href: "/faq", label: "FAQ" }}
      />
    </>
  );
}
