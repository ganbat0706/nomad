"use client";

import { ShoppingBag } from "lucide-react";
import { motion } from "motion/react";
import { useCart } from "@/components/cart/cart-provider";
import { cn } from "@/lib/cn";
import { EASE_OUT_SOFT } from "./use-overlay";

interface CartButtonProps {
  className?: string;
}

/** Толгойн сагсны товч — тоог зөвхөн localStorage-оос уншиж дууссаны дараа харуулна */
export function CartButton({ className }: CartButtonProps) {
  const { itemCount, isHydrating, openCart } = useCart();
  const showCount = !isHydrating && itemCount > 0;

  return (
    <button
      type="button"
      onClick={openCart}
      aria-label={showCount ? `Cart, ${itemCount} ${itemCount === 1 ? "item" : "items"}` : "Cart"}
      className={cn(
        "relative inline-flex h-11 w-11 items-center justify-center text-ink transition-colors duration-300 hover:text-muted md:h-10 md:w-10",
        className,
      )}
    >
      <ShoppingBag className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
      {showCount && (
        <motion.span
          key={itemCount}
          aria-hidden="true"
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.35, ease: EASE_OUT_SOFT }}
          className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-ink px-1 text-[10px] font-medium leading-none text-ivory tabular-nums md:right-0.5 md:top-0.5"
        >
          {itemCount}
        </motion.span>
      )}
    </button>
  );
}
