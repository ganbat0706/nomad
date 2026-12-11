import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/lib/site";
import { PageHero } from "@/components/content/page-hero";
import { TrackingForm } from "@/components/content/tracking-form";

export const metadata: Metadata = {
  title: "Track Order",
  description:
    "Track your REDLINE order: enter your order number and email or phone to see where it is right now.",
};

export default function TrackingPage() {
  return (
    <>
      <PageHero
        eyebrow="Track Order"
        title="Where's my order?"
        lead="Enter your order number and the email or phone number you used at checkout."
      />

      <div className="container-page grid gap-16 py-16 md:grid-cols-12 md:py-24">
        <div className="md:col-span-8">
          <TrackingForm />
        </div>

        <aside className="space-y-8 text-sm leading-relaxed text-muted md:col-span-4">
          <div>
            <p className="eyebrow text-ink">Can&apos;t find your order number?</p>
            <p className="mt-2">
              It&apos;s in the subject line of your confirmation email and starts with{" "}
              <span className="text-ink">NMD-</span>. If the email never arrived, check your
              spam folder.
            </p>
          </div>
          <div>
            <p className="eyebrow text-ink">Delivery running late?</p>
            <p className="mt-2">
              If it&apos;s been more than 2 business days in Ulaanbaatar or 5 in the countryside,
              call us on{" "}
              <a href={`tel:${site.phone.replace(/\s/g, "")}`} className="text-ink underline-offset-4 hover:underline">
                {site.phone}
              </a>
              .
            </p>
          </div>
          <div>
            <p className="eyebrow text-ink">Shipping info</p>
            <p className="mt-2">
              Zones, prices and delivery times are on the{" "}
              <Link href="/shipping-returns" className="text-ink underline-offset-4 hover:underline">
                Shipping &amp; Returns
              </Link>{" "}
              page.
            </p>
          </div>
        </aside>
      </div>
    </>
  );
}
