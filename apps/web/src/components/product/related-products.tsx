import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Product } from "@/lib/types";
import { ProductCard } from "./product-card";

/** Барааны хуудасны доод хэсэг — ижил ангиллын бусад бараа */
export function RelatedProducts({ products }: { products: Product[] }) {
  if (products.length === 0) return null;

  return (
    <section aria-labelledby="related-heading" className="border-t border-line py-20 md:py-28">
      <div className="container-page">
        <div className="mb-8 flex items-end justify-between gap-4 md:mb-12">
          <div>
            <p className="eyebrow text-muted">Recommended</p>
            <h2
              id="related-heading"
              className="mt-2 font-display text-2xl font-bold tracking-tight md:text-3xl"
            >
              You may also like
            </h2>
          </div>
          <Link
            href="/collections"
            className="eyebrow hidden items-center gap-2 transition-colors duration-300 hover:text-muted md:inline-flex"
          >
            View all
            <ArrowRight aria-hidden className="size-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-x-3 gap-y-8 md:gap-x-6 md:gap-y-12 lg:grid-cols-4">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </div>
    </section>
  );
}
