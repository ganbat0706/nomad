import type { Metadata } from "next";
import { PageHero } from "@/components/content/page-hero";
import { StoreCard } from "@/components/content/store-card";
import { stores } from "@/lib/stores";
import { CtaBand } from "@/components/content/cta-band";

export const metadata: Metadata = {
  title: "Stores",
  description:
    "REDLINE stores: Ulaanbaatar (University Street, Zaisan) and Darkhan. Addresses, phone numbers, opening hours and maps.",
};

export default function StoresPage() {
  return (
    <>
      <PageHero
        eyebrow="Stores"
        title="Come in. Try it on."
        lead="Two stores in Ulaanbaatar, one in Darkhan. Pick up your online order from any of them."
      />

      <section className="container-page py-16 md:py-24" aria-label="Store list">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {stores.map((store) => (
            <StoreCard key={store.id} store={store} />
          ))}
        </div>
      </section>

      <CtaBand
        title="Not near a store?"
        text="We deliver in 1–2 days within Ulaanbaatar and 3–5 days to the countryside. Free shipping on orders over 250,000₮."
        primary={{ href: "/collections", label: "Shop online" }}
        secondary={{ href: "/shipping-returns", label: "Shipping info" }}
      />
    </>
  );
}
