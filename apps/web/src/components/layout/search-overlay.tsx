"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useRef, useState, type FormEvent } from "react";
import { ArrowUpRight, Search, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { getCategories, getProducts } from "@/lib/catalog";
import { SearchSuggestions } from "./search-suggestions";
import { EASE_OUT_SOFT, useOverlay } from "./use-overlay";

interface SearchOverlayProps {
  open: boolean;
  onClose: () => void;
}

const MAX_SUGGESTIONS = 5;
const POPULAR_TERMS = ["hoodie", "cashmere", "jacket", "tee", "beanie"];
/** Хоосон төлөвт харуулах ангиллын тоо — илүү бол жагсаалт хэт урт болно */
const MAX_QUICK_CATEGORIES = 5;

// Тестийн каталог статик тул нэг удаа уншина
const quickCategories = getCategories().slice(0, MAX_QUICK_CATEGORIES);

const rowClass =
  "group flex min-h-11 w-full items-center gap-3 text-left text-sm text-ink transition-colors duration-300 hover:text-muted";

/** Дээрээс гулсан орж ирэх хайлт — бичих бүрт каталогоос шууд санал харуулна */
export function SearchOverlay({ open, onClose }: SearchOverlayProps) {
  const router = useRouter();
  const panelRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");

  useOverlay(open, onClose, panelRef, { initialFocus: inputRef });

  const trimmed = query.trim();
  const matches = useMemo(() => (trimmed ? getProducts({ search: trimmed }) : []), [trimmed]);
  const suggestions = matches.slice(0, MAX_SUGGESTIONS);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!trimmed) return;
    router.push(`/search?q=${encodeURIComponent(trimmed)}`);
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="search-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Search"
          className="fixed inset-0 z-50"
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
            className="absolute inset-x-0 top-0 max-h-[90dvh] overflow-y-auto overscroll-contain border-b border-line bg-ivory will-change-transform"
            initial={{ y: "-100%" }}
            animate={{ y: 0 }}
            exit={{ y: "-100%", transition: { duration: 0.4, ease: [0.4, 0, 1, 1] } }}
            transition={{ duration: 0.6, ease: EASE_OUT_SOFT }}
          >
            <div className="container-page py-4 md:py-8">
              <form
                role="search"
                onSubmit={submit}
                className="flex items-center gap-3 border-b-2 border-ink pb-3 md:gap-4 md:pb-4"
              >
                <Search className="h-5 w-5 shrink-0 text-muted md:h-6 md:w-6" strokeWidth={1.5} aria-hidden="true" />
                <label htmlFor="site-search" className="sr-only">
                  Search products
                </label>
                <input
                  id="site-search"
                  ref={inputRef}
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="What are you looking for?"
                  autoComplete="off"
                  enterKeyHint="search"
                  className="font-display min-w-0 flex-1 bg-transparent text-lg font-medium tracking-tight outline-none placeholder:font-normal placeholder:text-muted/60 focus-visible:outline-none md:text-3xl [&::-webkit-search-cancel-button]:hidden"
                />
                <kbd className="hidden shrink-0 border border-line px-1.5 py-0.5 font-sans text-[10px] uppercase tracking-[0.1em] text-muted md:inline-block">
                  Esc
                </kbd>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close search"
                  className="-mr-3 inline-flex h-11 w-11 shrink-0 items-center justify-center text-ink transition-colors hover:text-muted md:-mr-2 md:h-10 md:w-10"
                >
                  <X className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
                </button>
              </form>

              <div className="pt-5 md:pt-8">
                {!trimmed && (
                  <div className="grid gap-8 md:grid-cols-2 md:gap-12 lg:gap-16">
                    <section aria-labelledby="search-popular">
                      <p id="search-popular" className="eyebrow border-b border-line pb-3 text-muted">
                        Popular searches
                      </p>
                      <ul className="mt-1">
                        {POPULAR_TERMS.map((term) => (
                          <li key={term}>
                            <button type="button" onClick={() => setQuery(term)} className={rowClass}>
                              <Search className="h-3.5 w-3.5 shrink-0 text-muted" strokeWidth={1.5} aria-hidden="true" />
                              <span className="flex-1">{term}</span>
                              <ArrowUpRight
                                className="h-4 w-4 shrink-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                                strokeWidth={1.5}
                                aria-hidden="true"
                              />
                            </button>
                          </li>
                        ))}
                      </ul>
                    </section>

                    <section aria-labelledby="search-categories">
                      <p id="search-categories" className="eyebrow border-b border-line pb-3 text-muted">
                        Categories
                      </p>
                      <ul className="mt-1">
                        {quickCategories.map((category) => (
                          <li key={category.id}>
                            <Link href={`/collections/${category.slug}`} onClick={onClose} className={rowClass}>
                              <span className="flex-1">{category.name}</span>
                              <ArrowUpRight
                                className="h-4 w-4 shrink-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                                strokeWidth={1.5}
                                aria-hidden="true"
                              />
                            </Link>
                          </li>
                        ))}
                        <li>
                          <Link
                            href="/collections"
                            onClick={onClose}
                            className="inline-flex min-h-11 items-center text-xs font-medium uppercase tracking-[0.14em] transition-colors hover:text-muted"
                          >
                            All products
                          </Link>
                        </li>
                      </ul>
                    </section>
                  </div>
                )}

                {trimmed && (
                  <SearchSuggestions
                    query={trimmed}
                    products={suggestions}
                    total={matches.length}
                    onNavigate={onClose}
                  />
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
