import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/lib/types";
import { formatPrice } from "@/lib/format";
import { ButtonLink } from "@/components/ui/button";
import { Eyebrow } from "./section-head";

/**
 * Нэг барааг хоёр хуваасан editorial блок: зүүнд зураг, баруунд хар дэвсгэр дээр
 * том нэр, онцлог, үнэ. Hero шиг "зураг дээрх текст" биш — нүдэнд өөр хэмнэл.
 */
export function Lookbook({ product }: { product: Product }) {
  const secondImage = product.images[1];
  const highlights = product.details.slice(0, 3);

  return (
    <section className="bg-ink text-ivory">
      <div className="grid lg:grid-cols-12">
        <Link
          href={`/products/${product.slug}`}
          className="group relative block aspect-[4/5] overflow-hidden sm:aspect-[4/3] lg:col-span-7 lg:aspect-auto lg:min-h-[88vh]"
        >
          <Image
            src={product.images[0]}
            alt={product.name}
            fill
            sizes="(min-width: 1024px) 58vw, 100vw"
            className="object-cover transition-transform duration-[1200ms] ease-[var(--ease-out-soft)] group-hover:scale-[1.03]"
          />
          {secondImage && (
            <span className="absolute bottom-5 right-5 hidden w-[28%] overflow-hidden border border-ivory/20 shadow-none md:block lg:bottom-8 lg:right-8">
              <span className="relative block aspect-[3/4]">
                <Image
                  src={secondImage}
                  alt=""
                  aria-hidden
                  fill
                  sizes="(min-width: 1024px) 16vw, 28vw"
                  className="object-cover"
                />
              </span>
            </span>
          )}
        </Link>

        <div className="container-page flex flex-col justify-between py-10 lg:col-span-5 lg:py-14">
          <div className="flex items-center justify-between">
            <Eyebrow tone="ivory">Featured product</Eyebrow>
            <span className="eyebrow text-ivory/50">{product.sizes.length} sizes</span>
          </div>

          <div className="my-12 lg:my-16">
            <h2 className="font-display text-[2.25rem] leading-[0.9] tracking-[-0.03em] sm:text-5xl xl:text-6xl">
              <Link href={`/products/${product.slug}`} className="transition-colors hover:text-ivory/70">
                {product.name}
              </Link>
            </h2>
            <p className="mt-5 max-w-md text-sm leading-relaxed text-ivory/65 md:text-base">
              {product.description}
            </p>
            {highlights.length > 0 && (
              <ul className="mt-8 max-w-md divide-y divide-ivory/15 border-y border-ivory/15">
                {highlights.map((item, i) => (
                  <li key={item} className="flex items-baseline gap-5 py-3 text-sm">
                    <span className="eyebrow w-6 shrink-0 text-ivory/40">{String(i + 1).padStart(2, "0")}</span>
                    <span className="text-ivory/85">{item}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="eyebrow text-ivory/50">From</p>
              <p className="mt-2 font-display text-2xl tracking-tight sm:text-3xl">
                {formatPrice(product.price)}
                {product.compareAtPrice && (
                  <span className="ml-3 text-base text-ivory/40 line-through sm:text-lg">
                    {formatPrice(product.compareAtPrice)}
                  </span>
                )}
              </p>
            </div>
            <ButtonLink href={`/products/${product.slug}`} size="lg" className="bg-ivory text-ink hover:bg-ivory">
              View product
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}
