"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, type Variants } from "motion/react";
import { getCategoryBySlug } from "@/lib/catalog";
import type { MenuGroup } from "@/lib/navigation";
import { EASE_OUT_SOFT } from "./use-overlay";

interface MegaMenuProps {
  id: string;
  open: boolean;
  group: MenuGroup | null;
  /** Холбоос дарахад цэсийг хаана */
  onNavigate: () => void;
}

/** Багана, зургууд ээлжлэн гарч ирнэ — нэг дор биш */
const gridVariants: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.05, delayChildren: 0.04 } },
};

const columnVariants: Variants = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: EASE_OUT_SOFT } },
};

/**
 * Desktop-ийн бүтэн өргөнтэй цэс. Brandbook: ivory дэвсгэр, доод талдаа
 * 6px улаан хил. Нээх/хаахыг толгой хэсэг удирдана.
 */
export function MegaMenu({ id, open, group, onNavigate }: MegaMenuProps) {
  const promos = (group?.promoSlugs ?? [])
    .map((slug) => getCategoryBySlug(slug))
    .filter((category) => category !== undefined);

  return (
    <AnimatePresence>
      {open && group && (
        <motion.nav
          id={id}
          // Тогтмол key — бүлэг солигдоход хоёр panel зэрэг render хийгдэж
          // `id` давхардахаас сэргийлнэ (агуулга нь дотроо шинэчлэгдэнэ)
          key="mega-menu"
          aria-label={`${group.label} menu`}
          className="absolute inset-x-0 top-full hidden border-b-[6px] border-red bg-ivory text-ink lg:block"
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0, transition: { duration: 0.4, ease: EASE_OUT_SOFT } }}
          exit={{ opacity: 0, y: -4, transition: { duration: 0.2, ease: "easeOut" } }}
        >
          <motion.div
            className="container-page grid grid-cols-4 gap-8 pb-10 pt-8"
            variants={gridVariants}
            initial="hidden"
            animate="show"
          >
            {group.columns.map((column) => (
              <motion.div key={column.title} variants={columnVariants}>
                <p className="eyebrow mb-3">{column.title}</p>
                <ul className="space-y-2 text-[15px]">
                  {column.links.map((link) => (
                    <li key={`${link.href}-${link.label}`}>
                      <Link
                        href={link.href}
                        onClick={onNavigate}
                        className="inline-flex items-center gap-2 py-0.5 transition-colors duration-300 hover:text-red"
                      >
                        {link.label}
                        {link.tag && (
                          <span className="rounded-full bg-red px-1.5 py-0.5 text-[11px] font-bold leading-none text-ivory">
                            {link.tag}
                          </span>
                        )}
                      </Link>
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}

            {promos.map((category) => (
              <motion.div key={category.id} variants={columnVariants}>
                <Link
                  href={`/collections/${category.slug}`}
                  onClick={onNavigate}
                  className="group block"
                >
                  <span className="relative block aspect-[4/5] overflow-hidden bg-blush">
                    <Image
                      src={category.image}
                      alt=""
                      fill
                      sizes="(min-width: 1280px) 20vw, 24vw"
                      className="object-cover transition-transform duration-700 ease-[var(--ease-out-soft)] group-hover:scale-[1.04]"
                    />
                  </span>
                  <span className="eyebrow mt-3 block transition-colors duration-300 group-hover:text-red">
                    {category.name}
                  </span>
                </Link>
              </motion.div>
            ))}
          </motion.div>
        </motion.nav>
      )}
    </AnimatePresence>
  );
}
