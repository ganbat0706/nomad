import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/content/page-hero";
import { Accordion } from "@/components/content/accordion";
import { faqCategories } from "@/components/content/faq-data";
import { CtaBand } from "@/components/content/cta-band";

export const metadata: Metadata = {
  title: "FAQ",
  description:
    "Answers to common questions about orders, shipping, returns, payment and products. QPay, bank transfer, 14-day returns, delivery times.",
};

export default function FaqPage() {
  return (
    <>
      <PageHero
        eyebrow="Help"
        title="Frequently asked questions."
        lead="Can't find what you're looking for? Reach out via the contact page — we reply within 24 hours on business days."
      />

      <div className="container-page grid gap-12 py-16 md:grid-cols-12 md:py-24">
        {/* Ангилал руу үсрэх цэс — дэлгэц дээр наалддаг, утсан дээр хэвтээ гүйлгэнэ */}
        <nav aria-label="FAQ categories" className="md:col-span-3">
          <ul className="-mx-5 flex gap-1 overflow-x-auto px-5 md:sticky md:top-24 md:mx-0 md:flex-col md:px-0">
            {faqCategories.map((category) => (
              <li key={category.id} className="shrink-0">
                <Link
                  href={`#${category.id}`}
                  className="eyebrow block border border-line px-3 py-2 text-muted transition-colors hover:border-ink hover:text-ink md:border-0 md:border-l md:px-4"
                >
                  {category.title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="space-y-20 md:col-span-8 md:col-start-5">
          {faqCategories.map((category) => (
            <section key={category.id} id={category.id} className="scroll-mt-24" aria-labelledby={`${category.id}-title`}>
              <h2 id={`${category.id}-title`} className="font-display text-2xl font-bold tracking-tight md:text-3xl">
                {category.title}
              </h2>
              <Accordion items={category.items} className="mt-6" />
            </section>
          ))}
        </div>
      </div>

      <CtaBand
        title="Still have a question?"
        text="Sizing, products, orders — whatever it is, we'll answer."
        primary={{ href: "/contact", label: "Contact" }}
        secondary={{ href: "/shipping-returns", label: "Shipping & Returns" }}
      />
    </>
  );
}
