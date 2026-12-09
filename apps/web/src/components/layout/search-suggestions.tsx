"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Product } from "@/lib/types";
import { formatPrice, discountPercent } from "@/lib/format";
import { cn } from "@/lib/cn";

interface SearchSuggestionsProps {
  query: string;
  products: Product[];
  /** Нийт тохирсон барааны тоо — жагсаалтаас олон бол "бүгдийг харах" дээр гарна */
  total: number;
  onNavigate: () => void;
}

/** Хайлтын давхаргын саналын жагсаалт — зураг, нэр, дэд гарчиг, үнэ */
export function SearchSuggestions({ query, products, total, onNavigate }: SearchSuggestionsProps) {
  if (products.length === 0) {
    return (
      <div className="py-2">
        <p className="text-sm text-ink">
          No results for &ldquo;{query}&rdquo;.
        </p>
        <p className="mt-1 text-sm text-muted">Try a different word or check the spelling.</p>
      </div>
    );
  }

  return (
    <section aria-labelledby="search-results-heading">
      <div className="flex items-baseline justify-between border-b border-line pb-3">
        <p id="search-results-heading" className="eyebrow text-muted">
          Products
        </p>
        <p className="text-xs tabular-nums text-muted" aria-live="polite">
          {total} {total === 1 ? "result" : "results"}
        </p>
      </div>

      <ul className="divide-y divide-line">
        {products.map((product) => {
          const discount = discountPercent(product.price, product.compareAtPrice);
          const onSale = discount !== null;
          return (
            <li key={product.id}>
              <Link
                href={`/products/${product.slug}`}
                onClick={onNavigate}
                className="group -mx-2 flex items-center gap-4 px-2 py-3 transition-colors duration-300 hover:bg-bone"
              >
                <span className="relative h-20 w-[3.75rem] shrink-0 overflow-hidden bg-line">
                  <Image
                    src={product.images[0]}
                    alt=""
                    fill
                    sizes="60px"
                    className="object-cover transition-transform duration-700 ease-[var(--ease-out-soft)] group-hover:scale-105"
                  />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium text-ink">{product.name}</span>
                  <span className="mt-0.5 block truncate text-xs text-muted">{product.subtitle}</span>
                  {product.isNew && (
                    <span className="eyebrow mt-1.5 inline-block bg-ink px-1.5 py-0.5 text-[9px] leading-none text-bone">
                      New
                    </span>
                  )}
                </span>
                <span className="shrink-0 text-right text-sm tabular-nums">
                  <span className={cn("block", onSale && "text-accent")}>{formatPrice(product.price)}</span>
                  {onSale && product.compareAtPrice !== null && (
                    <span className="mt-0.5 block text-xs text-muted">
                      <span className="line-through">{formatPrice(product.compareAtPrice)}</span>
                      <span className="ml-1.5">−{discount}%</span>
                    </span>
                  )}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>

      <Link
        href={`/search?q=${encodeURIComponent(query)}`}
        onClick={onNavigate}
        className="group mt-2 inline-flex min-h-11 items-center gap-2 text-xs font-medium uppercase tracking-[0.14em] transition-colors hover:text-muted"
      >
        View all {total} {total === 1 ? "result" : "results"}
        <ArrowRight
          className="h-4 w-4 transition-transform duration-500 ease-[var(--ease-out-soft)] group-hover:translate-x-1"
          strokeWidth={1.5}
          aria-hidden="true"
        />
      </Link>
    </section>
  );
}
