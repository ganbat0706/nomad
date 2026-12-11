"use client";

import Link from "next/link";
import { useCallback, useRef, useState } from "react";
import { Menu } from "lucide-react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { RedlineWordmark } from "@/components/brand/redline-wordmark";
import { MENU } from "@/lib/navigation";
import { site } from "@/lib/site";
import { cn } from "@/lib/cn";
import { AnnouncementBar } from "./announcement-bar";
import { HeaderToolsConnected } from "./header-tools";
import { MegaMenu } from "./mega-menu";
import { MobileMenu } from "./mobile-menu";
import { SearchOverlay } from "./search-overlay";
import { useHeaderScroll } from "./use-header-scroll";
import { useMegaMenu } from "./use-mega-menu";

/**
 * Brandbook: толгой хар дэвсгэртэй, голдоо REDLINE үгийн тэмдэг.
 * Цэсний элемент нээлттэй үед доогуураа улаан зураастай болно.
 */
const navItem =
  "inline-flex min-h-11 items-center px-3 text-sm font-semibold transition-colors duration-300 " +
  "hover:text-blush aria-expanded:text-blush " +
  "aria-expanded:shadow-[inset_0_-3px_var(--color-red)]";

export function SiteHeader() {
  const { hidden, reveal } = useHeaderScroll();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);

  // Escape дарахад фокус сүүлд идэвхжсэн товч руу буцна
  const activeTriggerRef = useRef<HTMLButtonElement | null>(null);
  const headerBarRef = useRef<HTMLDivElement>(null);
  const {
    open: megaOpen,
    openMenu,
    closeMenu,
    scheduleClose,
    cancelClose,
    onContainerBlur,
  } = useMegaMenu(headerBarRef, activeTriggerRef);

  const openGroup = useCallback(
    (id: string, trigger: HTMLButtonElement | null) => {
      activeTriggerRef.current = trigger;
      setActiveId(id);
      openMenu();
    },
    [openMenu],
  );

  const closeMobile = useCallback(() => setMobileOpen(false), []);
  const closeSearch = useCallback(() => setSearchOpen(false), []);

  const activeGroup = MENU.find((group) => group.id === activeId) ?? null;
  const showHeader = !hidden || megaOpen;

  return (
    <MotionConfig reducedMotion="user">
      <AnnouncementBar />

      <header
        className={cn(
          "sticky top-0 z-40 bg-ink text-ivory transition-transform duration-500 ease-[var(--ease-out-soft)]",
          !showHeader && "-translate-y-full",
        )}
        onFocusCapture={reveal}
      >
        <div
          ref={headerBarRef}
          className="relative"
          onMouseEnter={cancelClose}
          onMouseLeave={scheduleClose}
          onBlur={onContainerBlur}
        >
          <div className="container-page">
            {/* Лого зүүнд, цэс голд, хэрэгсэл баруунд — mockup-ийн дараалал */}
            <div className="grid min-h-16 grid-cols-[auto_1fr_auto] items-center gap-4">
              <Link href="/" aria-label={`${site.name} — Home`} className="block">
                <RedlineWordmark className="h-[18px] w-[156px] md:h-[22px] md:w-[190px]" />
              </Link>

              <div className="flex items-center justify-center">
                <button
                  type="button"
                  onClick={() => setMobileOpen(true)}
                  aria-label="Open menu"
                  aria-expanded={mobileOpen}
                  aria-controls="mobile-menu"
                  className="-ml-3 inline-flex h-11 w-11 items-center justify-center transition-colors duration-300 hover:text-blush lg:hidden"
                >
                  <Menu className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />
                </button>

                <nav aria-label="Main navigation" className="hidden lg:flex">
                  {MENU.map((group) => (
                    <button
                      key={group.id}
                      type="button"
                      aria-expanded={megaOpen && activeId === group.id}
                      aria-controls={megaOpen ? "mega-menu" : undefined}
                      onMouseEnter={(event) => openGroup(group.id, event.currentTarget)}
                      // Клавиатураар дамжихад цэс нь фокустай товчоо дагана —
                      // эс бөгөөс өмнөх бүлгийн цэс нээлттэй хэвээр үлдэнэ
                      onFocus={(event) => openGroup(group.id, event.currentTarget)}
                      // Клавиатур (detail=0): дахин дарахад хаана. Хулгана: hover аль хэдийн нээсэн
                      onClick={(event) =>
                        event.detail === 0 && megaOpen && activeId === group.id
                          ? closeMenu()
                          : openGroup(group.id, event.currentTarget)
                      }
                      className={cn(navItem, group.accent && "text-red hover:text-red")}
                    >
                      {group.label}
                    </button>
                  ))}
                </nav>
              </div>

              <HeaderToolsConnected
                onOpenSearch={() => setSearchOpen(true)}
                searchOpen={searchOpen}
              />
            </div>
          </div>

          <MegaMenu
            id="mega-menu"
            open={megaOpen}
            group={activeGroup}
            onNavigate={closeMenu}
          />
        </div>
      </header>

      {/* Mega menu нээлттэйд хуудасны үлдсэн хэсгийг бүдгэрүүлнэ */}
      <AnimatePresence>
        {megaOpen && (
          <motion.div
            key="mega-backdrop"
            className="fixed inset-0 z-30 hidden bg-ink/25 lg:block"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      {/* Давхаргууд нь толгойн гадна — transform-той эцэг доторх `fixed` зөв ажилладаггүй */}
      <MobileMenu id="mobile-menu" open={mobileOpen} onClose={closeMobile} />
      <SearchOverlay open={searchOpen} onClose={closeSearch} />
    </MotionConfig>
  );
}
