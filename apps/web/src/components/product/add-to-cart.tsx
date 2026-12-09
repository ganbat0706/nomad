"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Minus, Plus } from "lucide-react";
import type { Product, SizeValue, Variant } from "@/lib/types";
import { useCart } from "@/components/cart/cart-provider";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/cn";
import { SIZE_GROUP_ID } from "./variant-selector";

interface AddToCartProps {
  product: Product;
  color: string;
  size: SizeValue | null;
  variant: Variant | undefined;
}

/** "Нэмэгдлээ" төлөв хэр удаан харагдах вэ (мс) */
const ADDED_FEEDBACK_MS = 1800;

const stepperButton =
  "flex h-full w-12 items-center justify-center transition-colors duration-300 hover:bg-line/50 disabled:pointer-events-none disabled:opacity-30";

export function AddToCart({ product, color, size, variant }: AddToCartProps) {
  const { addLine } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  // Үндсэн товч дэлгэцээс дээш гарсан үед л утсан дээрх наалдмал бар харагдана
  const [stickyVisible, setStickyVisible] = useState(false);
  const inlineRef = useRef<HTMLDivElement>(null);

  const stock = variant?.stock ?? 0;
  const canAdd = size !== null && variant !== undefined && stock > 0;
  // Variant солигдоход тоо нь шинэ үлдэгдлээс хэтрэхгүй — effect-гүйгээр шууд тооцно
  const effectiveQuantity = Math.min(quantity, Math.max(1, stock));
  const price = variant?.price ?? product.price;

  useEffect(() => {
    if (!added) return;
    const timer = setTimeout(() => setAdded(false), ADDED_FEEDBACK_MS);
    return () => clearTimeout(timer);
  }, [added]);

  useEffect(() => {
    const node = inlineRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => setStickyVisible(!entry.isIntersecting && entry.boundingClientRect.top < 0),
      { threshold: 0 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const handleAdd = () => {
    if (!canAdd || !variant || !size) return;
    addLine({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      image: product.images[0],
      color,
      size,
      price: variant.price,
      quantity: effectiveQuantity,
      maxQuantity: stock,
    });
    setAdded(true);
  };

  // Наалдмал бар дээр хэмжээ сонгоогүй бол сонголт руу гүйлгэнэ — хэрэглэгч төөрөхгүй
  const handleStickyClick = () => {
    if (size === null) {
      document.getElementById(SIZE_GROUP_ID)?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    handleAdd();
  };

  const label =
    size === null
      ? "Select a size"
      : stock === 0
        ? "Sold out"
        : added
          ? "Added"
          : "Add to cart";

  const buttonTone = cn(
    !canAdd && "cursor-not-allowed bg-line text-muted hover:bg-line",
    added && "bg-success hover:bg-success",
  );

  return (
    <>
      <div ref={inlineRef} className="flex gap-3">
        <div
          role="group"
          aria-label="Quantity"
          className="flex h-14 shrink-0 items-center border border-line-strong bg-paper"
        >
          <button
            type="button"
            aria-label="Decrease quantity"
            disabled={!canAdd || effectiveQuantity <= 1}
            onClick={() => setQuantity(effectiveQuantity - 1)}
            className={stepperButton}
          >
            <Minus aria-hidden className="size-4" />
          </button>
          <span aria-live="polite" className="w-8 text-center text-sm font-medium tabular-nums">
            {effectiveQuantity}
          </span>
          <button
            type="button"
            aria-label="Increase quantity"
            disabled={!canAdd || effectiveQuantity >= stock}
            onClick={() => setQuantity(effectiveQuantity + 1)}
            className={stepperButton}
          >
            <Plus aria-hidden className="size-4" />
          </button>
        </div>

        {/* Native disabled биш — товч screen reader-т уншигдаж, тайлбар нь харагдана */}
        <Button
          size="lg"
          aria-disabled={!canAdd}
          onClick={handleAdd}
          className={cn("min-w-0 flex-1", buttonTone)}
        >
          {added && <Check aria-hidden className="size-4" />}
          <span className="truncate">{label}</span>
        </Button>
      </div>

      {/* Утсан дээрх наалдмал CTA: үнэ + товч. lg-ээс дээш панель өөрөө sticky тул хэрэггүй */}
      <div
        aria-hidden={!stickyVisible}
        inert={!stickyVisible}
        className={cn(
          "fixed inset-x-0 bottom-0 z-30 border-t border-line bg-paper/95 backdrop-blur-md transition-transform duration-500 ease-[var(--ease-out-soft)] lg:hidden",
          stickyVisible ? "translate-y-0" : "translate-y-full",
        )}
      >
        <div className="container-page flex items-center gap-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{product.name}</p>
            <p className="text-sm tabular-nums text-muted">{formatPrice(price)}</p>
          </div>
          <Button
            size="md"
            aria-disabled={size !== null && !canAdd}
            onClick={handleStickyClick}
            className={cn("shrink-0", size !== null && buttonTone)}
          >
            {added && <Check aria-hidden className="size-4" />}
            {size === null ? "Choose size" : label}
          </Button>
        </div>
      </div>
    </>
  );
}
