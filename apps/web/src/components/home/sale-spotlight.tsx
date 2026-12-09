import type { Product } from "@/lib/types";
import { ButtonLink } from "@/components/ui/button";
import { ProductCard } from "@/components/product/product-card";
import { Eyebrow } from "./section-head";

/**
 * Хямдралын хэсэг — хар дэвсгэр дээр. Карусель биш, тогтсон 2×2 сүлжээ:
 * өмнөх, дараагийн эгнээнээс нүдэнд өөр хэмнэл. Толгой нь lg дээр гүйлгэх үед
 * зогсож (sticky), сүлжээ хажуугаар нь өнгөрнө.
 */
export function SaleSpotlight({ products }: { products: Product[] }) {
  const items = products.slice(0, 4);

  return (
    <div className="container-page grid gap-12 lg:grid-cols-12 lg:gap-8">
      <div className="lg:sticky lg:top-32 lg:col-span-4 lg:self-start">
        <Eyebrow tone="accent">Limited</Eyebrow>
        <h2 className="mt-4 font-display text-[2rem] leading-[0.92] tracking-[-0.03em] sm:text-5xl lg:text-6xl">
          On sale
        </h2>
        <p className="mt-6 max-w-xs text-sm leading-relaxed text-bone/60">
          Last sizes of the season. Once they’re gone, we don’t make them again.
        </p>
        <ButtonLink href="/collections/sale" size="lg" className="mt-8 bg-bone text-ink hover:bg-paper">
          All sale ({products.length})
        </ButtonLink>
      </div>

      <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-6 lg:col-span-8">
        {items.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
}
