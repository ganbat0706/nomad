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
 * Mockup: зургийн ЗҮҮН захаас гулсаж гарах нарийн зурвас, хэмжээнүүд
 * босоогоор. Агуулахгүй хэмжээ дундуураа зураастай, дарагдахгүй.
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

  // Тухайн өнгөөр нэг ч хэмжээ байхгүй бол зурвас огт харуулахгүй
  if (!options.some((option) => option.inStock)) return null;

  return (
    <div
      className={cn(
        "absolute inset-y-0 left-0 z-[32] flex w-[60px] flex-col items-center justify-center gap-2.5 bg-ivory px-2 py-3",
        "transition-transform duration-[250ms] ease-[var(--ease-out-soft)]",
        // Утсанд hover байхгүй тул үргэлж харагдана; том дэлгэцэнд hover/focus-д гарна
        "lg:-translate-x-[101%] lg:group-hover:translate-x-0 group-focus-within:translate-x-0",
      )}
    >
      <p className="m-0 text-[11px] font-medium uppercase tracking-[0.06em] underline underline-offset-[3px]">
        Size
      </p>
      <div className="flex flex-col gap-1.5">
        {options.map(({ size, variant, inStock }) => (
          <button
            key={size}
            type="button"
            disabled={!inStock}
            title={inStock ? undefined : "Sold out"}
            aria-label={
              inStock
                ? `Add ${product.name}, size ${sizeLabel(size)}, to bag`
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
              show(`${product.name} · ${sizeLabel(size)} added to bag`);
            }}
            className={cn(
              "h-9 w-11 rounded-full border text-[13px] font-medium transition-colors duration-200",
              inStock
                ? "border-ink hover:bg-ink hover:text-ivory"
                : "cursor-not-allowed border-line-strong text-line-strong line-through",
            )}
          >
            {sizeLabel(size)}
          </button>
        ))}
      </div>
    </div>
  );
}
