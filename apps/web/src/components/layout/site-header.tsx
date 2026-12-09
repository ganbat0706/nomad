"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useRef, useState } from "react";
import { ChevronDown, Menu, Search, User } from "lucide-react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { getCategories } from "@/lib/catalog";
import { site } from "@/lib/site";
import { cn } from "@/lib/cn";
import { AnnouncementBar } from "./announcement-bar";
import { CartButton } from "./cart-button";
import { MegaMenu } from "./mega-menu";
import { MobileMenu } from "./mobile-menu";
import { SearchOverlay } from "./search-overlay";
import { useHeaderScroll } from "./use-header-scroll";
import { useMegaMenu } from "./use-mega-menu";

const NAV_LINKS = [
  { href: "/collections/new-arrivals", label: "New" },
  { href: "/collections/sale", label: "Sale", accent: true },
  { href: "/about", label: "About" },
];

/** Утсан дээр 44px хүрэх талбай; desktop дээр нягт 40px */
const iconButton =
  "inline-flex h-11 w-11 items-center justify-center text-ink transition-colors duration-300 hover:text-muted md:h-10 md:w-10";

/**
 * Цэсний элемент: доогуур зураас hover-т зүүнээс гарч, гарахдаа баруун тийш алга болно.
 * Идэвхтэй хуудас (aria-current) болон нээлттэй mega menu-д зураас бүтэн.
 */
const navItem =
  "group/nav relative inline-flex h-10 items-center gap-1 text-[11px] font-medium uppercase tracking-[0.16em] text-ink " +
  "transition-colors duration-300 hover:text-ink-soft " +
  "after:absolute after:inset-x-0 after:bottom-1.5 after:h-px after:origin-right after:scale-x-0 after:bg-ink " +
  "after:transition-transform after:duration-500 after:ease-[var(--ease-out-soft)] " +
  "hover:after:origin-left hover:after:scale-x-100 " +
  "aria-expanded:after:origin-left aria-expanded:after:scale-x-100 " +
  "aria-[current=page]:after:origin-left aria-[current=page]:after:scale-x-100";

// Тестийн каталог статик тул нэг удаа уншина. API холбогдоход props болгон дамжуулна.
const categories = getCategories();

function isActivePath(pathname: string | null, href: string): boolean {
  if (!pathname) return false;
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SiteHeader() {
  const pathname = usePathname();
  const { hidden, scrolled, reveal } = useHeaderScroll();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const megaTriggerRef = useRef<HTMLButtonElement>(null);
  const headerBarRef = useRef<HTMLDivElement>(null);
  const {
    open: megaOpen,
    openMenu: openMega,
    closeMenu: closeMega,
    scheduleClose: scheduleMegaClose,
    cancelClose: cancelMegaClose,
    onContainerBlur: onHeaderBlur,
  } = useMegaMenu(headerBarRef, megaTriggerRef);

  const closeMobile = useCallback(() => setMobileOpen(false), []);
  const closeSearch = useCallback(() => setSearchOpen(false), []);

  const showHeader = !hidden || megaOpen;
  const compact = scrolled && !megaOpen;
  const elevated = scrolled || megaOpen;

  // "Дэлгүүр" нь каталогийн аль ч хуудсанд идэвхтэй — гэхдээ шууд холбоостой (Шинэ, Хямдрал) хуудсанд биш
  const linkedPath = NAV_LINKS.some((link) => isActivePath(pathname, link.href));
  const shopActive =
    !linkedPath && (isActivePath(pathname, "/collections") || isActivePath(pathname, "/products"));

  return (
    <MotionConfig reducedMotion="user">
      <AnnouncementBar />

      <header
        className={cn(
          "sticky top-0 z-40 transition-transform duration-500 ease-[var(--ease-out-soft)]",
          !showHeader && "-translate-y-full",
        )}
        onFocusCapture={reveal}
      >
        <div
          ref={headerBarRef}
          className={cn(
            "relative border-b transition-[background-color,border-color,box-shadow] duration-500 ease-[var(--ease-out-soft)]",
            elevated ? "border-line bg-paper/90 backdrop-blur-md" : "border-transparent bg-bone",
          )}
          onMouseEnter={cancelMegaClose}
          onMouseLeave={scheduleMegaClose}
          onBlur={onHeaderBlur}
        >
          <div
            className={cn(
              "container-page grid grid-cols-[1fr_auto_1fr] items-center transition-[height] duration-500 ease-[var(--ease-out-soft)]",
              compact ? "h-14 md:h-16" : "h-14 md:h-[4.75rem]",
            )}
          >
            <div className="flex items-center">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Open menu"
                aria-expanded={mobileOpen}
                aria-controls="mobile-menu"
                className={cn(iconButton, "-ml-3 md:hidden")}
              >
                <Menu className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
              </button>

              <nav aria-label="Main navigation" className="hidden items-center gap-8 md:flex lg:gap-9">
                <button
                  ref={megaTriggerRef}
                  type="button"
                  aria-expanded={megaOpen}
                  aria-controls="mega-menu"
                  aria-current={shopActive ? "page" : undefined}
                  onMouseEnter={openMega}
                  // Хулгана/touch: hover аль хэдийн нээсэн тул дахин хаахгүй. Клавиатур (detail=0): toggle
                  onClick={(event) =>
                    event.detail === 0 && megaOpen ? closeMega() : openMega()
                  }
                  className={navItem}
                >
                  Shop
                  <ChevronDown
                    className={cn(
                      "h-3 w-3 text-muted transition-transform duration-500 ease-[var(--ease-out-soft)]",
                      megaOpen && "rotate-180",
                    )}
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                </button>
                {NAV_LINKS.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    aria-current={isActivePath(pathname, link.href) ? "page" : undefined}
                    onMouseEnter={closeMega}
                    onFocus={closeMega}
                    className={navItem}
                  >
                    {link.label}
                    {link.accent && (
                      <span
                        className="mb-2 ml-0.5 h-1 w-1 rounded-full bg-accent"
                        aria-hidden="true"
                      />
                    )}
                  </Link>
                ))}
              </nav>
            </div>

            <Link
              href="/"
              aria-label={`${site.name} — Home`}
              className={cn(
                "font-display text-[1.375rem] font-black leading-none tracking-tight transition-transform duration-500 ease-[var(--ease-out-soft)] md:text-2xl",
                compact && "md:scale-[0.92]",
              )}
            >
              {site.name}
            </Link>

            <div className="flex items-center justify-end gap-0.5 sm:gap-1">
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                aria-label="Search"
                aria-expanded={searchOpen}
                className={iconButton}
              >
                <Search className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
              </button>
              <Link
                href="/tracking"
                aria-label="Track order"
                className={cn(iconButton, "hidden sm:inline-flex")}
              >
                <User className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
              </Link>
              <CartButton className="-mr-3 md:-mr-2" />
            </div>
          </div>

          <MegaMenu id="mega-menu" open={megaOpen} categories={categories} onNavigate={closeMega} />
        </div>
      </header>

      {/* Mega menu нээлттэйд хуудасны үлдсэн хэсгийг бүдгэрүүлнэ — толгойн гадна, доор нь давхарлана */}
      <AnimatePresence>
        {megaOpen && (
          <motion.div
            key="mega-backdrop"
            className="fixed inset-0 z-30 hidden bg-ink/25 md:block"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      {/* Давхаргууд нь толгойн гадна — transform-той эцэг доторх `fixed` зөв ажилладаггүй */}
      <MobileMenu id="mobile-menu" open={mobileOpen} categories={categories} onClose={closeMobile} />
      <SearchOverlay open={searchOpen} onClose={closeSearch} />
    </MotionConfig>
  );
}
