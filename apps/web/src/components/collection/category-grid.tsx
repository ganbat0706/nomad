import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Category } from "@/lib/types";
import { cn } from "@/lib/cn";

export interface CategoryWithCount {
  category: Category;
  count: number;
}

/**
 * Editorial grid: эхний ангилал өргөн (16/9) — улирлын онцлох; бусад нь 4/5.
 * Hover дээр зураг зөөлөн томорч, сум баруун дээш "гарна".
 */
export function CategoryGrid({ items }: { items: CategoryWithCount[] }) {
  return (
    <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6 xl:grid-cols-3">
      {items.map(({ category, count }, i) => {
        const wide = i === 0;
        return (
          <li key={category.id} className={cn(wide && "md:col-span-2")}>
            <Link href={`/collections/${category.slug}`} className="group block">
              <div
                className={cn(
                  "relative overflow-hidden bg-line/40",
                  wide ? "aspect-[4/5] md:aspect-[16/9]" : "aspect-[4/5]",
                )}
              >
                <Image
                  src={category.image}
                  alt={category.name}
                  fill
                  priority={i < 2}
                  sizes={
                    wide
                      ? "(min-width: 1280px) 66vw, 100vw"
                      : "(min-width: 1280px) 33vw, (min-width: 768px) 50vw, 100vw"
                  }
                  className="object-cover transition-transform duration-700 ease-[var(--ease-out-soft)] group-hover:scale-[1.03]"
                />
                <div
                  aria-hidden
                  className="absolute inset-0 bg-ink/0 transition-colors duration-700 ease-[var(--ease-out-soft)] group-hover:bg-ink/10"
                />
                <span
                  aria-hidden
                  className="absolute right-4 top-4 flex size-10 items-center justify-center bg-ivory text-ink opacity-0 transition-all duration-500 ease-[var(--ease-out-soft)] group-hover:opacity-100 md:translate-y-2 md:group-hover:translate-y-0"
                >
                  <ArrowUpRight className="size-4" />
                </span>
              </div>

              <div className="mt-4 flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <h2
                    className={cn(
                      "font-display font-medium tracking-tight transition-colors duration-300 group-hover:text-charcoal",
                      wide ? "text-2xl md:text-3xl" : "text-xl md:text-2xl",
                    )}
                  >
                    {category.name}
                  </h2>
                  <p className="mt-1.5 max-w-md text-sm leading-relaxed text-muted">{category.description}</p>
                </div>
                <p className="eyebrow shrink-0 pt-2 text-muted tabular-nums">{count} {count === 1 ? "product" : "products"}</p>
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
