import type { Metadata } from "next";
import { getCategories, getNewArrivals, getProducts } from "@/lib/catalog";
import { site } from "@/lib/site";
import { HeroSlider } from "@/components/home/hero-slider";
import { RedLine } from "@/components/home/red-line";
import { ProductRail } from "@/components/home/product-rail";
import { CategoryTiles } from "@/components/home/category-tiles";
import { CollectionsAccordion } from "@/components/home/collections-accordion";
import { BrandDuo } from "@/components/home/brand-duo";
import { StoreList } from "@/components/home/store-list";
import { Newsletter } from "@/components/home/newsletter";
import { LightBeams } from "@/components/home/light-beams";
import { SectionHead } from "@/components/home/section-head";
import { Reveal } from "@/components/home/reveal";

export const metadata: Metadata = {
  title: `${site.fullName} — ${site.tagline}`,
  description: site.description,
};

/**
 * Brandbook §5-ийн дараалал:
 * hero слайдер → улаан шугам + од → барааны эгнээ ×3 → ангиллын хавтан →
 * Community/Members → дэлгүүрүүд → newsletter.
 *
 * `data-flow-*` нь нэг тасралтгүй улаан шугамын эхлэл, хөндлөн гарах цэг,
 * төгсгөлийг тэмдэглэнэ (`light-beams.tsx`).
 */
export default function HomePage() {
  const newArrivals = getNewArrivals(8);
  const knitwear = getProducts({ category: "knitwear" });
  const outerwear = getProducts({ category: "outerwear" });
  const tileCategories = getCategories()
    .filter((category) => category.slug !== "sale")
    .slice(0, 6);

  return (
    <>
      <LightBeams />
      <HeroSlider />
      <RedLine />

      <section className="pb-10 pt-10" data-flow-start>
        <Reveal>
          <ProductRail
            products={newArrivals}
            eyebrow="FW26"
            title="New arrivals"
            href="/collections/new-arrivals"
          />
        </Reveal>
      </section>

      <CollectionsAccordion />

      <section className="pb-10">
        <Reveal>
          <ProductRail
            products={knitwear}
            eyebrow="FW26"
            title="Knitwear"
            href="/collections/knitwear"
          />
        </Reveal>
      </section>

      <section className="pb-10">
        <Reveal>
          <ProductRail
            products={outerwear}
            eyebrow="FW26"
            title="Outerwear"
            href="/collections/outerwear"
          />
        </Reveal>
      </section>

      <section className="pb-10" data-flow-cross>
        <div className="container-page mb-5">
          <SectionHead eyebrow="Categories" title="What are you looking for?" />
        </div>
        <CategoryTiles categories={tileCategories} />
      </section>

      <BrandDuo />

      <section className="container-page py-10">
        <div className="mb-6">
          <SectionHead eyebrow="Stores" title="Come in. Try it on." href="/stores" />
        </div>
        <StoreList />
      </section>

      <Newsletter />
    </>
  );
}
