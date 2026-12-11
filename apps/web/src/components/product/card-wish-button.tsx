"use client";

import { Heart } from "lucide-react";
import { useWishlist } from "@/components/wishlist/use-wishlist";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/cn";

/**
 * Картан дээрх хүслийн зүрх. Картын холбоос нь зурган дээр давхарга тул
 * энэ товч түүнээс дээр (`z-10`) сууна — дарахад хуудас солигдохгүй.
 */
export function CardWishButton({
  productId,
  productName,
}: {
  productId: string;
  productName: string;
}) {
  const { has, toggle } = useWishlist();
  const { show } = useToast();
  const active = has(productId);

  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={active ? `Remove ${productName} from wishlist` : `Add ${productName} to wishlist`}
      onClick={() => {
        toggle(productId);
        show(active ? "Removed from wishlist" : "Added to wishlist");
      }}
      className="absolute right-2 top-2 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full bg-ivory text-ink transition-colors duration-300 hover:text-red"
    >
      <Heart
        className={cn("h-[18px] w-[18px]", active && "fill-red text-red")}
        strokeWidth={1.8}
        aria-hidden="true"
      />
    </button>
  );
}
