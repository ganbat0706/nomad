"use client";

import Link from "next/link";
import { useRef } from "react";
import { X } from "lucide-react";
import { AnimatePresence, motion, type Variants } from "motion/react";
import { RedlineWordmark } from "@/components/brand/redline-wordmark";
import { MENU } from "@/lib/navigation";
import { site } from "@/lib/site";
import { EASE_OUT_SOFT, useOverlay } from "./use-overlay";

interface MobileMenuProps {
  id: string;
  open: boolean;
  onClose: () => void;
}

const SOCIAL_LINKS = [
  { href: site.social.instagram, label: "Instagram" },
  { href: site.social.tiktok, label: "TikTok" },
  { href: site.social.facebook, label: "Facebook" },
];

/** Мөр бүр доороос зөөлөн гарч ирнэ; эцэг нь ээлжлүүлнэ */
const listVariants: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.04, delayChildren: 0.14 } },
};
const rowVariants: Variants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE_OUT_SOFT } },
};

/** Утасны бүтэн дэлгэцийн цэс — ангилал бүр accordion болж нээгдэнэ */
export function MobileMenu({ id, open, onClose }: MobileMenuProps) {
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
          className="fixed inset-0 z-50 lg:hidden"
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
            className="absolute inset-y-0 left-0 flex w-full max-w-[26rem] flex-col bg-ivory will-change-transform"
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%", transition: { duration: 0.4, ease: [0.4, 0, 1, 1] } }}
            transition={{ duration: 0.6, ease: EASE_OUT_SOFT }}
          >
            <div className="container-page flex h-14 shrink-0 items-center justify-between border-b border-line">
              <Link href="/" onClick={onClose} aria-label={`${site.name} — Home`}>
                <RedlineWordmark className="h-[18px] w-[156px] text-ink" />
              </Link>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close menu"
                className="-mr-3 inline-flex h-11 w-11 items-center justify-center text-ink transition-colors duration-300 hover:text-red"
              >
                <X className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />
              </button>
            </div>

            <motion.div
              className="container-page flex-1 overflow-y-auto py-4"
              variants={listVariants}
              initial="hidden"
              animate="show"
            >
              {MENU.map((group) => (
                <motion.details
                  key={group.id}
                  variants={rowVariants}
                  className="border-b border-line"
                >
                  <summary className="flex min-h-[52px] cursor-pointer items-center font-display text-base font-extrabold uppercase tracking-[0.04em]">
                    {group.label}
                  </summary>
                  {group.columns.map((column) => (
                    <ul key={column.title} className="mb-4 space-y-3 pl-1">
                      {column.links.map((link) => (
                        <li key={`${link.href}-${link.label}`}>
                          <Link
                            href={link.href}
                            onClick={onClose}
                            className="inline-flex items-center gap-2 text-[15px] text-ink transition-colors duration-300 hover:text-red"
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
                  ))}
                </motion.details>
              ))}

              <motion.div variants={rowVariants} className="flex gap-5 pt-6 text-sm text-muted">
                {SOCIAL_LINKS.map((link) => (
                  <a
                    key={link.label}
                    href={link.href}
                    target="_blank"
                    rel="noreferrer"
                    className="transition-colors duration-300 hover:text-red"
                  >
                    {link.label}
                  </a>
                ))}
              </motion.div>
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
