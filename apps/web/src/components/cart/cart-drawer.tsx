"use client";

import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";
import { useCart } from "@/components/cart/cart-provider";
import { CartLineItem } from "@/components/cart/cart-line-item";
import { CartLinesSkeleton, CartTotals } from "@/components/cart/cart-totals";
import { FreeShippingBar } from "@/components/cart/free-shipping-bar";
import { ShippingTabs } from "@/components/cart/shipping-tabs";
import { ButtonLink } from "@/components/ui/button";

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Баруун талаас гулсан орж ирэх сагсны цонх. Төлөв нь бүхэлдээ CartProvider-т
 * байгаа тул энд зөвхөн харуулах, хаах, фокус барих л үүрэгтэй.
 */
export function CartDrawer() {
  const { lines, itemCount, subtotal, shipping, total, freeShippingRemaining, isOpen, isHydrating, closeCart } =
    useCart();
  const panelRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  // Escape-ээр хаах, Tab-ийг цонх дотор барих, хаагдахад фокусыг буцаах
  useEffect(() => {
    if (!isOpen) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    closeButtonRef.current?.focus();

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        closeCart();
        return;
      }
      if (e.key !== "Tab" || !panelRef.current) return;
      const focusable = Array.from(panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE));
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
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
      previouslyFocused?.focus?.();
    };
  }, [isOpen, closeCart]);

  const isEmpty = !isHydrating && lines.length === 0;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50">
          <motion.button
            type="button"
            aria-label="Close cart"
            onClick={closeCart}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="absolute inset-0 w-full cursor-default bg-ink/40"
          />

          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="cart-drawer-title"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-ivory shadow-none"
          >
            <header className="flex items-center justify-between border-b border-line px-5 py-4">
              <h2 id="cart-drawer-title" className="font-display text-base tracking-tight">
                Cart{itemCount > 0 && <span className="ml-2 text-sm text-muted">({itemCount})</span>}
              </h2>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={closeCart}
                aria-label="Close"
                className="-mr-2 p-2 text-ink transition-colors hover:text-muted"
              >
                <X className="size-5" aria-hidden />
              </button>
            </header>

            {isEmpty ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-5 px-5 text-center">
                <p className="font-display text-lg tracking-tight">Your cart is empty</p>
                <p className="max-w-xs text-sm text-muted">
                  We&apos;re sure you&apos;ll find something you love.
                </p>
                <ButtonLink href="/collections" onClick={closeCart}>
                  Continue shopping
                </ButtonLink>
              </div>
            ) : (
              <>
                <div className="flex-1 overflow-y-auto px-5">
                  {!isHydrating && (
                    <FreeShippingBar remaining={freeShippingRemaining} className="border-b border-line py-4" />
                  )}
                  {isHydrating ? (
                    <CartLinesSkeleton />
                  ) : (
                    <ul className="divide-y divide-line">
                      {lines.map((line) => (
                        <CartLineItem key={line.key} line={line} onNavigate={closeCart} />
                      ))}
                    </ul>
                  )}
                </div>

                <footer className="border-t border-line bg-ivory px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-4">
                  <ShippingTabs />
                  <CartTotals subtotal={subtotal} shipping={shipping} total={total} />
                  <div className="mt-4 flex flex-col gap-2">
                    <ButtonLink href="/checkout" size="lg" onClick={closeCart} className="w-full">
                      Checkout
                    </ButtonLink>
                    <ButtonLink href="/cart" variant="ghost" size="sm" onClick={closeCart} className="w-full">
                      View cart
                    </ButtonLink>
                  </div>
                </footer>
              </>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
