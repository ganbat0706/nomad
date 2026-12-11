import type { Metadata } from "next";
import { getCategories, getNewArrivals, getProducts } from "@/lib/catalog";
import { site } from "@/lib/site";
import { HeroSlider } from "@/components/home/hero-slider";
import { RedLine } from "@/components/home/red-line";
import { ProductRail } from "@/components/home/product-rail";
import { CategoryTiles } from "@/components/home/category-tiles";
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
 * `data-beam-anchor` нь scroll-ын гэрлийн шугам хаана огтлохыг тэмдэглэнэ.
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
      <div data-beam-anchor>
        <RedLine />
      </div>

      <section className="container-page pb-16 pt-16 md:pt-20" data-beam-anchor>
        <Reveal>
          <ProductRail
            products={newArrivals}
            eyebrow="FW2026"
            title="New arrivals"
            count={newArrivals.length}
            href="/collections/new-arrivals"
          />
        </Reveal>
      </section>

      <section className="container-page pb-16">
        <Reveal>
          <ProductRail
            products={knitwear}
            eyebrow="FW2026"
            title="Knitwear"
            count={knitwear.length}
            href="/collections/knitwear"
          />
        </Reveal>
      </section>

      <section className="container-page pb-16 md:pb-20" data-beam-anchor>
        <Reveal>
          <ProductRail
            products={outerwear}
            eyebrow="FW2026"
            title="Outerwear"
            count={outerwear.length}
            href="/collections/outerwear"
          />
        </Reveal>
      </section>

      <section className="pb-16 md:pb-20">
        <div className="container-page mb-6">
          <SectionHead eyebrow="Categories" title="What are you looking for?" />
        </div>
        <CategoryTiles categories={tileCategories} />
      </section>

      <div data-beam-anchor>
        <BrandDuo />
      </div>

      <section className="container-page py-16 md:py-24">
        <div className="mb-6">
          <SectionHead eyebrow="Stores" title="Come in. Try it on." href="/stores" />
        </div>
        <StoreList />
      </section>

      <div data-beam-anchor>
        <Newsletter />
      </div>
    </>
  );
}
