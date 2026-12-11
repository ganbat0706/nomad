"use client";

import Link from "next/link";
import { Heart, Search, User } from "lucide-react";
import { useCart } from "@/components/cart/cart-provider";
import { useWishlist } from "@/components/wishlist/use-wishlist";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/cn";

/** Утсан дээр 44px хүрэх талбай; desktop дээр нягт 40px */
const iconButton =
  "relative inline-flex h-11 w-11 items-center justify-center transition-colors duration-300 hover:text-blush md:h-10 md:w-10";

const badge =
  "absolute right-1 top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-red px-1 text-[11px] font-bold leading-none text-ivory tabular-nums md:right-0.5 md:top-0.5";

/** Толгойн баруун талын хэрэгслүүд: хайлт, захиалга, хүслийн жагсаалт, сагс */
export function HeaderTools({
  onOpenSearch,
  searchOpen,
  cartCount,
  cartHydrating,
  onOpenCart,
}: {
  onOpenSearch: () => void;
  searchOpen: boolean;
  cartCount: number;
  cartHydrating: boolean;
  onOpenCart: () => void;
}) {
  const wishlist = useWishlist();
  const { show } = useToast();
  const showCart = !cartHydrating && cartCount > 0;

  return (
    <div className="flex items-center justify-end gap-0.5 sm:gap-1">
      <button
        type="button"
        onClick={onOpenSearch}
        aria-label="Search"
        aria-expanded={searchOpen}
        className={iconButton}
      >
        <Search className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />
      </button>

      <Link
        href="/tracking"
        aria-label="Track order"
        className={cn(iconButton, "hidden sm:inline-flex")}
      >
        <User className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />
      </Link>

      <button
        type="button"
        // Хүслийн жагсаалтын хуудас хараахан байхгүй — одоохондоо тоог л мэдэгдэнэ
        onClick={() =>
          show(
            wishlist.count
              ? `${wishlist.count} ${wishlist.count === 1 ? "item" : "items"} in your wishlist`
              : "Your wishlist is empty",
          )
        }
        aria-label={
          wishlist.count
            ? `Wishlist, ${wishlist.count} ${wishlist.count === 1 ? "item" : "items"}`
            : "Wishlist"
        }
        className={iconButton}
      >
        <Heart className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />
        {wishlist.count > 0 && (
          <span className={badge} aria-hidden="true">
            {wishlist.count}
          </span>
        )}
      </button>

      <button
        type="button"
        onClick={onOpenCart}
        aria-label={
          showCart ? `Cart, ${cartCount} ${cartCount === 1 ? "item" : "items"}` : "Cart"
        }
        className={cn(iconButton, "-mr-3 md:-mr-2")}
      >
        <CartIcon />
        {showCart && (
          <span className={badge} aria-hidden="true">
            {cartCount}
          </span>
        )}
      </button>
    </div>
  );
}

/** Mockup-ийн сагс: энгийн хайрцаг + бариул */
function CartIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      aria-hidden="true"
    >
      <path d="M5 8h14l-1 13H6z" />
      <path d="M9 8V6a3 3 0 0 1 6 0v2" />
    </svg>
  );
}

/** Толгойн сагсны товчийг useCart-тай холбох жижиг бүрхүүл */
export function HeaderToolsConnected({
  onOpenSearch,
  searchOpen,
}: {
  onOpenSearch: () => void;
  searchOpen: boolean;
}) {
  const { itemCount, isHydrating, openCart } = useCart();
  return (
    <HeaderTools
      onOpenSearch={onOpenSearch}
      searchOpen={searchOpen}
      cartCount={itemCount}
      cartHydrating={isHydrating}
      onOpenCart={openCart}
    />
  );
}
