"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { SlidersHorizontal, X } from "lucide-react";
import type { ColorOption, SizeValue } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { FilterPanel } from "./filter-panel";
import { clearFilters, hasActiveFilters, type Filters } from "./filters";
import { useFilterNav } from "./use-filter-nav";

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Утсан дээрх шүүлтүүр: доороос гарч ирэх хуудас. Дотор нь desktop-ийн
 * хажуугийн баганатай ижил FilterPanel — props нь server-ээс ирнэ.
 */
export function MobileFilterSheet({
  colors,
  sizes,
  filters,
  resultCount,
}: {
  colors: ColorOption[];
  sizes: SizeValue[];
  filters: Filters;
  resultCount: number;
}) {
  const [open, setOpen] = useState(false);
  const { navigate, isPending } = useFilterNav();
  const activeCount =
    filters.colors.length + filters.sizes.length + (filters.minPrice !== null || filters.maxPrice !== null ? 1 : 0);
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const close = () => setOpen(false);

  // Escape-ээр хаах, Tab-ийг хуудас дотор барих, body-г гүйлгэхгүй, фокус буцаах
  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") return setOpen(false);
      if (e.key !== "Tab" || !panelRef.current) return;
      const items = Array.from(panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE));
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
      previous?.focus?.();
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-expanded={open}
        className="inline-flex h-11 items-center gap-2 rounded-full border border-line-strong bg-ivory px-4 text-xs font-medium transition-colors duration-300 hover:border-ink lg:hidden"
      >
        <SlidersHorizontal className="size-4" aria-hidden />
        Filters
        {activeCount > 0 && (
          <span className="flex size-4 items-center justify-center bg-ink text-[10px] tabular-nums text-ivory">
            {activeCount}
          </span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.button
              type="button"
              aria-label="Close filters"
              onClick={close}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="absolute inset-0 bg-ink/40"
            />
            <motion.div
              ref={panelRef}
              role="dialog"
              aria-modal="true"
              aria-label="Filters"
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="absolute inset-x-0 bottom-0 flex max-h-[88dvh] flex-col bg-ivory"
            >
              <div className="flex items-center justify-between border-b border-line px-5 py-3">
                <h2 className="font-display text-base font-medium tracking-tight">
                  Filters
                  {activeCount > 0 && (
                    <span className="ml-2 text-sm font-normal tabular-nums text-muted">({activeCount})</span>
                  )}
                </h2>
                <button
                  ref={closeRef}
                  type="button"
                  onClick={close}
                  aria-label="Close"
                  className="-mr-2 flex size-11 items-center justify-center text-ink transition-colors duration-300 hover:text-muted"
                >
                  <X className="size-5" aria-hidden />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-5 py-6">
                {/* Сонголт бүрт хаагдахгүй — хэд хэдэн шүүлтүүр дараалан сонгож болно */}
                <FilterPanel colors={colors} sizes={sizes} filters={filters} />
              </div>

              <div className="flex gap-3 border-t border-line px-5 py-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
                {hasActiveFilters(filters) && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => navigate(clearFilters(filters))}
                    className="shrink-0"
                  >
                    Clear
                  </Button>
                )}
                <Button type="button" onClick={close} aria-busy={isPending} className="flex-1">
                  Show {resultCount} {resultCount === 1 ? "result" : "results"}
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
