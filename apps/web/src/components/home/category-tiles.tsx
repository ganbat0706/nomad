import Image from "next/image";
import Link from "next/link";
import type { Category } from "@/lib/types";

/**
 * Ангиллын хавтангийн сүлжээ. Brandbook: blush дэвсгэр, хоорондоо 3px зайтай,
 * hover дээр улаан хүрээ дотогшоо гарна.
 */
export function CategoryTiles({ categories }: { categories: Category[] }) {
  return (
    <div className="grid grid-cols-2 gap-[3px] md:grid-cols-3 lg:grid-cols-6">
      {categories.map((category) => (
        <Link
          key={category.id}
          href={`/collections/${category.slug}`}
          className="group relative flex aspect-square items-end bg-blush p-4 outline-red outline-offset-[-3px] transition-[outline-width] duration-200 hover:outline-[3px]"
        >
          <Image
            src={category.image}
            alt=""
            fill
            sizes="(min-width: 1024px) 17vw, (min-width: 768px) 33vw, 50vw"
            className="object-cover opacity-90 transition-opacity duration-500 group-hover:opacity-100"
          />
          <span className="relative bg-ivory px-2.5 py-1.5 text-[13px] font-semibold text-ink">
            {category.name}
          </span>
        </Link>
      ))}
    </div>
  );
}
