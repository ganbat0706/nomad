import Image from "next/image";
import Link from "next/link";
import type { Category } from "@/lib/types";

/**
 * Ангиллын хавтангийн сүлжээ. Mockup: 3/4 харьцаа, бодит зураг бүтнээрээ,
 * хоорондоо 3px зайтай, нэр нь доод буланд ivory pill дээр доогуур зураастай.
 */
export function CategoryTiles({ categories }: { categories: Category[] }) {
  return (
    <div className="grid grid-cols-2 gap-[3px] md:grid-cols-3 lg:grid-cols-6">
      {categories.map((category) => (
        <Link
          key={category.id}
          href={`/collections/${category.slug}`}
          className="group relative flex aspect-[3/4] items-end overflow-hidden bg-blush p-3.5"
        >
          <Image
            src={category.image}
            alt=""
            fill
            sizes="(min-width: 1024px) 17vw, (min-width: 768px) 33vw, 50vw"
            className="object-cover transition-transform duration-700 ease-[var(--ease-out-soft)] group-hover:scale-[1.04]"
          />
          <span className="relative z-[31] bg-ivory px-2.5 py-1.5 text-sm font-medium uppercase tracking-[0.03em] text-ink underline underline-offset-4">
            {category.name}
          </span>
        </Link>
      ))}
    </div>
  );
}
