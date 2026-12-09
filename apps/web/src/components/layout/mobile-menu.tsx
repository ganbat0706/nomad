"use client";

import Link from "next/link";
import { useRef } from "react";
import { ArrowUpRight, X } from "lucide-react";
import { AnimatePresence, motion, type Variants } from "motion/react";
import { getProducts } from "@/lib/catalog";
import type { Category } from "@/lib/types";
import { site } from "@/lib/site";
import { cn } from "@/lib/cn";
import { EASE_OUT_SOFT, useOverlay } from "./use-overlay";

interface MobileMenuProps {
  id: string;
  open: boolean;
  categories: Category[];
  onClose: () => void;
}

const STATIC_LINKS = [
  { href: "/tracking", label: "Track Order" },
  { href: "/shipping-returns", label: "Shipping & Returns" },
  { href: "/stores", label: "Stores" },
  { href: "/faq", label: "FAQ" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

const SOCIAL_LINKS = [
  { href: site.social.instagram, label: "Instagram" },
  { href: site.social.facebook, label: "Facebook" },
  { href: site.social.tiktok, label: "TikTok" },
];

/** Мөр бүр доороос зөөлөн гарч ирнэ; эцэг нь ээлжлүүлнэ */
const listVariants: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.04, delayChildren: 0.16 } },
};
const rowVariants: Variants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: EASE_OUT_SOFT } },
};

/** Утасны бүтэн дэлгэцийн цэс — зүүнээс гулсаж орно, ангиллууд том үсгээр */
export function MobileMenu({ id, open, categories, onClose }: MobileMenuProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  useOverlay(open, onClose, panelRef);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="mobile-menu"
          id={id}
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          className="fixed inset-0 z-50 md:hidden"
        >
          <motion.div
            className="absolute inset-0 bg-ink/40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            onClick={onClose}
            aria-hidden="true"
          />

          <motion.div
            ref={panelRef}
            className="absolute inset-y-0 left-0 flex w-full flex-col bg-bone will-change-transform"
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%", transition: { duration: 0.4, ease: [0.4, 0, 1, 1] } }}
            transition={{ duration: 0.6, ease: EASE_OUT_SOFT }}
          >
            <div className="container-page flex h-14 shrink-0 items-center justify-between border-b border-line">
              <Link
                href="/"
                onClick={onClose}
                className="font-display text-[1.375rem] font-black leading-none tracking-tight"
                aria-label={`${site.name} — Home`}
              >
                {site.name}
              </Link>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close menu"
                className="-mr-3 inline-flex h-11 w-11 items-center justify-center text-ink transition-colors hover:text-muted"
              >
                <X className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
              </button>
            </div>

            <nav aria-label="Main navigation" className="flex-1 overflow-y-auto overscroll-contain">
              <motion.ul
                className="container-page pt-6 pb-2"
                variants={listVariants}
                initial="hidden"
                animate="show"
              >
                {categories.map((category, index) => {
                  const count = getProducts({ category: category.slug }).length;
                  const isSale = category.slug === "sale";
                  return (
                    <motion.li key={category.id} variants={rowVariants}>
                      <Link
                        href={`/collections/${category.slug}`}
                        onClick={onClose}
                        className="group flex min-h-14 items-baseline gap-3 border-b border-line py-3 transition-colors active:text-muted"
                      >
                        <span className="w-6 shrink-0 text-[11px] tabular-nums text-muted">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <span
                          className={cn(
                            "font-display min-w-0 flex-1 text-[clamp(1.5rem,6.4vw,2.125rem)] font-bold leading-[1.1] tracking-tight",
                            isSale && "text-accent",
                          )}
                        >
                          {category.name}
                        </span>
                        <span className="shrink-0 text-xs tabular-nums text-muted">{count}</span>
                      </Link>
                    </motion.li>
                  );
                })}
                <motion.li variants={rowVariants}>
                  <Link
                    href="/collections"
                    onClick={onClose}
                    className="inline-flex min-h-12 items-center gap-2 py-3 text-xs font-medium uppercase tracking-[0.14em]"
                  >
                    All products
                    <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                  </Link>
                </motion.li>
              </motion.ul>

              <motion.div
                className="container-page pt-6 pb-8"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.4 }}
              >
                <p className="eyebrow text-muted">Help</p>
                <ul className="mt-2 grid grid-cols-2 gap-x-6">
                  {STATIC_LINKS.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        onClick={onClose}
                        className="flex min-h-11 items-center text-sm text-ink transition-colors active:text-muted"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </motion.div>
            </nav>

            <div className="container-page flex shrink-0 items-center justify-between gap-4 border-t border-line py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
              <ul className="-ml-2 flex" aria-label="Social">
                {SOCIAL_LINKS.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      target="_blank"
                      rel="noreferrer"
                      className="eyebrow inline-flex min-h-11 items-center px-2 text-ink transition-colors active:text-muted"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
              <a
                href={`tel:${site.phone.replace(/\s+/g, "")}`}
                className="inline-flex min-h-11 items-center text-xs tabular-nums text-muted"
              >
                {site.phone}
              </a>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
