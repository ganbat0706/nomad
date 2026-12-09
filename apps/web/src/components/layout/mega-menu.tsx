"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { AnimatePresence, motion, type Variants } from "motion/react";
import { getProducts } from "@/lib/catalog";
import type { Category } from "@/lib/types";
import { cn } from "@/lib/cn";
import { EASE_OUT_SOFT } from "./use-overlay";

interface MegaMenuProps {
  id: string;
  open: boolean;
  categories: Category[];
  /** Холбоос дарахад цэсийг хаана */
  onNavigate: () => void;
}

interface MenuLink {
  href: string;
  label: string;
  accent?: boolean;
}

const HELP_LINKS: MenuLink[] = [
  { href: "/shipping-returns", label: "Shipping & Returns" },
  { href: "/tracking", label: "Track Order" },
  { href: "/stores", label: "Stores" },
  { href: "/faq", label: "FAQ" },
];

interface Highlight {
  category: Category;
  /** Зураг дээрх жижиг шошго */
  tag: string;
  accent?: boolean;
}

/** Зураг гаргах ангилалууд болон тэдний шошго. Олдохгүй бол эхний хоёр */
const HIGHLIGHT_SLUGS: (Omit<Highlight, "category"> & { slug: string })[] = [
  { slug: "new-arrivals", tag: "New" },
  { slug: "sale", tag: "Sale", accent: true },
];

/** Багана, зургууд ээлжлэн гарч ирнэ — нэг дор биш */
const gridVariants: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.05, delayChildren: 0.06 } },
};

const columnVariants: Variants = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE_OUT_SOFT } },
};

function MenuColumn({
  title,
  links,
  onNavigate,
}: {
  title: string;
  links: MenuLink[];
  onNavigate: () => void;
}) {
  return (
    <motion.div variants={columnVariants}>
      <p className="eyebrow border-b border-line pb-3 text-muted">{title}</p>
      <ul className="mt-4 space-y-1">
        {links.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              onClick={onNavigate}
              className={cn(
                "group/link inline-flex items-center gap-2 py-1 text-[15px] leading-snug transition-colors duration-300",
                link.accent ? "text-accent" : "text-ink hover:text-muted",
              )}
            >
              <span
                className={cn(
                  "relative after:absolute after:inset-x-0 after:-bottom-px after:h-px after:origin-right after:scale-x-0",
                  "after:bg-current after:transition-transform after:duration-500 after:ease-[var(--ease-out-soft)]",
                  "group-hover/link:after:origin-left group-hover/link:after:scale-x-100",
                )}
              >
                {link.label}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </motion.div>
  );
}

function HighlightCard({
  category,
  tag,
  accent,
  onNavigate,
}: Highlight & { onNavigate: () => void }) {
  const count = getProducts({ category: category.slug }).length;
  return (
    <motion.div variants={columnVariants}>
      <Link
        href={`/collections/${category.slug}`}
        onClick={onNavigate}
        className="group block"
      >
        <span className="relative block aspect-[4/5] overflow-hidden bg-line">
          <Image
            src={category.image}
            alt=""
            fill
            sizes="(min-width: 1280px) 20vw, 24vw"
            className="object-cover transition-transform duration-700 ease-[var(--ease-out-soft)] group-hover:scale-[1.04]"
          />
          <span
            className={cn(
              "eyebrow absolute left-3 top-3 px-2 py-1 leading-none",
              accent ? "bg-accent text-white" : "bg-bone text-ink",
            )}
          >
            {tag}
          </span>
        </span>
        <span className="mt-3 flex items-start justify-between gap-3">
          <span className="min-w-0">
            <span className="font-display block text-sm font-bold leading-tight tracking-tight">
              {category.name}
            </span>
            <span className="mt-1 block text-xs text-muted">{count} {count === 1 ? "item" : "items"}</span>
          </span>
          <ArrowUpRight
            className="mt-0.5 h-4 w-4 shrink-0 text-ink transition-transform duration-500 ease-[var(--ease-out-soft)] group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            strokeWidth={1.5}
            aria-hidden="true"
          />
        </span>
      </Link>
    </motion.div>
  );
}

/** Desktop-ийн бүтэн өргөнтэй цэс. Нээх/хаахыг толгой хэсэг удирдана */
export function MegaMenu({ id, open, categories, onNavigate }: MegaMenuProps) {
  const shopLinks: MenuLink[] = categories
    .filter((c) => c.group === "shop")
    .map((c) => ({ href: `/collections/${c.slug}`, label: c.name }));
  shopLinks.push({ href: "/collections", label: "All products" });

  const collectionLinks: MenuLink[] = categories
    .filter((c) => c.group === "collection")
    .map((c) => ({ href: `/collections/${c.slug}`, label: c.name, accent: c.slug === "sale" }));

  const highlights: Highlight[] = [];
  for (const { slug, tag, accent } of HIGHLIGHT_SLUGS) {
    const category = categories.find((c) => c.slug === slug);
    if (category) highlights.push({ category, tag, accent });
  }
  const featured: Highlight[] =
    highlights.length === HIGHLIGHT_SLUGS.length
      ? highlights
      : categories.slice(0, 2).map((category) => ({ category, tag: "Collection" }));

  return (
    <AnimatePresence>
      {open && (
        <motion.nav
          id={id}
          key="mega-menu"
          aria-label="Shop menu"
          className="absolute inset-x-0 top-full hidden border-b border-line bg-paper md:block"
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0, transition: { duration: 0.45, ease: EASE_OUT_SOFT } }}
          exit={{ opacity: 0, y: -4, transition: { duration: 0.25, ease: "easeOut" } }}
        >
          <motion.div
            className="container-page grid grid-cols-12 gap-8 py-10 lg:gap-12 lg:py-12"
            variants={gridVariants}
            initial="hidden"
            animate="show"
          >
            <div className="col-span-7 grid grid-cols-3 gap-8 lg:col-span-6">
              <MenuColumn title="Shop" links={shopLinks} onNavigate={onNavigate} />
              <MenuColumn title="Collections" links={collectionLinks} onNavigate={onNavigate} />
              <MenuColumn title="Help" links={HELP_LINKS} onNavigate={onNavigate} />
            </div>

            <div className="col-span-5 grid grid-cols-2 gap-5 lg:col-span-6 lg:gap-6">
              {featured.map((item) => (
                <HighlightCard key={item.category.id} {...item} onNavigate={onNavigate} />
              ))}
            </div>
          </motion.div>
        </motion.nav>
      )}
    </AnimatePresence>
  );
}
