import type { Metadata } from "next";
import {
  getCategories,
  getFeaturedProducts,
  getNewArrivals,
  getProducts,
} from "@/lib/catalog";
import { site } from "@/lib/site";
import { Hero } from "@/components/home/hero";
import { Marquee } from "@/components/home/marquee";
import { ProductRail } from "@/components/home/product-rail";
import { CategoryShowcase } from "@/components/home/category-showcase";
import { BrandStory } from "@/components/home/brand-story";
import { Lookbook } from "@/components/home/lookbook";
import { SaleSpotlight } from "@/components/home/sale-spotlight";
import { TrustBar } from "@/components/home/trust-bar";
import { Community } from "@/components/home/community";
import { Reveal } from "@/components/home/reveal";

export const metadata: Metadata = {
  title: `${site.fullName} — ${site.tagline}`,
  description: site.description,
};

const marqueeItems = [
  site.fullName,
  "Winter 2026",
  site.tagline,
  "Made in Mongolia",
  "Free shipping over 250,000₮",
];

/**
 * Хэсгүүдийн хэмнэл зориуд ээлжилнэ:
 * хар (hero, marquee) → цөцгий эгнээ → хайрлайн сүлжээ (ирмэгээс ирмэг) →
 * хар хуваагдсан lookbook → цөцгий текст/зураг → хар 2×2 → цөцгий эгнээ →
 * хайрлайн нүднүүд → зургийн мөр. Нэг хэлбэр хоёр удаа дараалахгүй.
 */
export default function HomePage() {
  const newArrivals = getNewArrivals(8);
  const featured = getFeaturedProducts(8);
  const shopCategories = getCategories().filter((c) => c.group === "shop").slice(0, 4);
  const onSale = getProducts({ category: "sale" });
  const lookbookProduct = featured[0];

  return (
    <>
      <Hero />
      <Marquee items={marqueeItems} />

      <section className="container-page pb-20 pt-16 md:pb-28 md:pt-24">
        <Reveal>
          <ProductRail
            products={newArrivals}
            eyebrow="Just dropped"
            title="New Arrivals"
            count={newArrivals.length}
            href="/collections/new-arrivals"
          />
        </Reveal>
      </section>

      <Reveal>
        <CategoryShowcase categories={shopCategories} />
      </Reveal>

      {lookbookProduct && <Lookbook product={lookbookProduct} />}

      <section className="container-page py-20 md:py-28">
        <Reveal>
          <BrandStory />
        </Reveal>
      </section>

      {onSale.length > 0 && (
        <section className="bg-ink py-20 text-ivory md:py-28">
          <Reveal>
            <SaleSpotlight products={onSale} />
          </Reveal>
        </section>
      )}

      <section className="container-page py-20 md:py-28">
        <Reveal>
          <ProductRail
            products={featured}
            eyebrow="Featured"
            title="Best sellers"
            count={featured.length}
            href="/collections"
          />
        </Reveal>
      </section>

      <Reveal>
        <TrustBar />
      </Reveal>

      <section className="py-20 md:py-28">
        <Reveal>
          <Community />
        </Reveal>
      </section>
    </>
  );
}
