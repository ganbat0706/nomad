import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Category } from "@/lib/types";
import { cn } from "@/lib/cn";
import { Eyebrow, InlineLink } from "./section-head";

/** lg дээрх байрлал: толгойн нүд + 4 ангилал, 12 баганат 2 мөр. Эхнийх нь 2 мөр өндөр. */
const cells = [
  "col-span-2 aspect-[4/3] lg:col-span-5 lg:row-span-2 lg:aspect-auto",
  "aspect-[3/4] lg:col-span-4 lg:aspect-auto",
  "aspect-[3/4] lg:col-span-3 lg:aspect-auto",
  "col-span-2 aspect-[4/3] lg:col-span-4 lg:aspect-auto",
];

/**
 * Ангиллын хайрлайн (1px) сүлжээ — ирмэгээс ирмэг хүртэл.
 * Толгой нь тусдаа мөр биш, сүлжээний нэг нүд: "гарчиг + эгнээ" хэмнэлийг таслана.
 */
export function CategoryShowcase({ categories }: { categories: Category[] }) {
  return (
    <div className="grid grid-cols-2 gap-px border-y border-line bg-line lg:grid-cols-12 lg:grid-rows-[repeat(2,22rem)] xl:grid-rows-[repeat(2,26rem)]">
      <div className="col-span-2 flex flex-col justify-between gap-10 bg-ivory px-5 py-8 md:px-8 lg:col-span-3 lg:py-10 xl:px-12">
        <div>
          <Eyebrow className="mb-4">Collections</Eyebrow>
          <h2 className="font-display text-[2rem] leading-[0.92] tracking-[-0.03em] sm:text-5xl lg:text-4xl xl:text-5xl">
            Where to
            <br />
            start
          </h2>
        </div>
        <InlineLink href="/collections">All Collections</InlineLink>
      </div>

      {categories.slice(0, 4).map((category, index) => (
        <Link
          key={category.id}
          href={`/collections/${category.slug}`}
          className={cn("group relative isolate overflow-hidden bg-ink", cells[index])}
        >
          <Image
            src={category.image}
            alt={category.name}
            fill
            sizes={index === 0 ? "(min-width: 1024px) 42vw, 100vw" : "(min-width: 1024px) 33vw, 50vw"}
            className="object-cover opacity-90 transition-all duration-700 ease-[var(--ease-out-soft)] group-hover:scale-[1.04] group-hover:opacity-100"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/10 to-transparent" aria-hidden />

          <span className="eyebrow absolute left-4 top-4 text-ivory/70 md:left-6 md:top-6">
            {String(index + 1).padStart(2, "0")}
          </span>

          <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-4 md:p-6">
            <div className="min-w-0">
              <h3 className="font-display text-lg leading-none tracking-tight text-ivory sm:text-xl lg:text-2xl">
                {category.name}
              </h3>
              <p className="mt-2 hidden max-w-xs text-xs leading-relaxed text-ivory/70 sm:line-clamp-1">
                {category.description}
              </p>
            </div>
            <span
              className="flex size-9 shrink-0 items-center justify-center border border-ivory/40 text-ivory transition-all duration-500 ease-[var(--ease-out-soft)] group-hover:bg-ivory group-hover:text-ink"
              aria-hidden
            >
              <ArrowUpRight className="size-4" strokeWidth={1.5} />
            </span>
          </div>
        </Link>
      ))}
    </div>
  );
}
