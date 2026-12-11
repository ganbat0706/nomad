"use client";

import { useCart } from "@/components/cart/cart-provider";
import { useToast } from "@/components/ui/toast";
import { findVariant } from "@/lib/catalog";
import { sizeLabel } from "@/lib/format";
import type { Product } from "@/lib/types";
import { cn } from "@/lib/cn";

/**
 * Картан дээрээс шууд сагслах. Эхний өнгөөр нь нэмнэ — өөр өнгө хэрэгтэй
 * бол барааны хуудас руу орно (тэнд бүх хувилбар байгаа).
 *
 * Desktop дээр hover/focus-д гарч ирнэ, утсанд үргэлж харагдана.
 */
export function CardQuickAdd({ product }: { product: Product }) {
  const { addLine } = useCart();
  const { show } = useToast();

  const color = product.colors[0];
  if (!color || product.sizes.length === 0) return null;

  const options = product.sizes.map((size) => {
    const variant = findVariant(product, color.value, size);
    return { size, variant, inStock: Boolean(variant && variant.stock > 0) };
  });

  // Тухайн өнгөөр нэг ч хэмжээ байхгүй бол хавтан огт харуулахгүй
  if (!options.some((option) => option.inStock)) return null;

  return (
    <div
      className={cn(
        "absolute inset-x-2 bottom-2 z-10 bg-ivory p-2.5 transition-transform duration-200 ease-[var(--ease-out-soft)]",
        "lg:translate-y-[130%] lg:group-hover:translate-y-0 lg:group-focus-within:translate-y-0",
      )}
    >
      <p className="mb-2 hidden text-[13px] font-semibold lg:block">Quick add</p>
      <div className="flex flex-wrap gap-1.5">
        {options.map(({ size, variant, inStock }) => (
          <button
            key={size}
            type="button"
            disabled={!inStock}
            aria-label={
              inStock
                ? `Add ${product.name}, size ${sizeLabel(size)}, to cart`
                : `Size ${sizeLabel(size)} is sold out`
            }
            onClick={() => {
              if (!variant || variant.stock < 1) return;
              addLine({
                productId: product.id,
                slug: product.slug,
                name: product.name,
                image: product.images[0],
                color: color.value,
                size,
                price: variant.price,
                quantity: 1,
                maxQuantity: variant.stock,
              });
              show(`${product.name} · ${sizeLabel(size)} added to cart`);
            }}
            className={cn(
              "inline-flex h-9 min-w-11 items-center justify-center rounded-full border border-ink px-2 text-[13px] font-semibold transition-colors duration-200",
              inStock
                ? "hover:bg-ink hover:text-ivory"
                : "cursor-not-allowed border-line text-muted line-through",
            )}
          >
            {sizeLabel(size)}
          </button>
        ))}
      </div>
    </div>
  );
}
