"use client";

import type { Product, SizeValue } from "@/lib/types";
import { findVariant } from "@/lib/catalog";
import { sizeLabel } from "@/lib/format";
import { cn } from "@/lib/cn";
import { SizeGuide } from "./size-guide";

interface VariantSelectorProps {
  product: Product;
  color: string;
  size: SizeValue | null;
  onColorChange: (color: string) => void;
  onSizeChange: (size: SizeValue) => void;
}

/** Хэмжээний группын id — утсан дээрх наалдмал товч "Хэмжээ сонгох" дээр энд гүйлгэнэ */
export const SIZE_GROUP_ID = "size-group";

/**
 * Дууссан сонголт дээр диагональ зураас — зөвхөн бүдгэрүүлснээс илүү тод, гэхдээ
 * тайван. Токены CSS хувьсагчаар зурдаг тул hex бичигдэхгүй.
 */
const SOLD_OUT_STRIKE =
  "bg-[linear-gradient(to_top_right,transparent_calc(50%-0.5px),var(--color-line-strong)_50%,transparent_calc(50%+0.5px))]";

/** Өнгө + хэмжээ сонгох хэсэг. Төлөвөө эзэмшихгүй, эцэг нь удирдана. */
export function VariantSelector({
  product,
  color,
  size,
  onColorChange,
  onSizeChange,
}: VariantSelectorProps) {
  const selectedColor = product.colors.find((c) => c.value === color);

  const isColorSoldOut = (value: string) =>
    product.sizes.every((s) => (findVariant(product, value, s)?.stock ?? 0) === 0);

  return (
    <div className="flex flex-col gap-7">
      <div>
        <div className="flex items-baseline justify-between gap-3">
          <span id="color-label" className="eyebrow text-muted">
            Color
          </span>
          <span className="text-sm">{selectedColor?.name}</span>
        </div>
        <div role="group" aria-labelledby="color-label" className="mt-3 flex flex-wrap gap-2">
          {product.colors.map((c) => {
            const active = c.value === color;
            const soldOut = isColorSoldOut(c.value);
            return (
              <button
                key={c.value}
                type="button"
                aria-pressed={active}
                aria-label={soldOut ? `${c.name} — sold out` : c.name}
                title={c.name}
                onClick={() => onColorChange(c.value)}
                className={cn(
                  "relative flex size-11 items-center justify-center rounded-full border transition-colors duration-300 ease-[var(--ease-out-soft)]",
                  active ? "border-ink" : "border-transparent hover:border-line-strong",
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    "size-7 rounded-full ring-1 ring-inset ring-ink/15 transition-opacity duration-300",
                    soldOut && "opacity-50",
                  )}
                  style={{ backgroundColor: c.hex }}
                />
                {soldOut && (
                  <span aria-hidden className={cn("absolute inset-1 rounded-full", SOLD_OUT_STRIKE)} />
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div id={SIZE_GROUP_ID} className="scroll-mt-28">
        <div className="flex items-baseline justify-between gap-3">
          <span id="size-label" className="eyebrow text-muted">
            Size
          </span>
          <SizeGuide />
        </div>
        {/* auto-fit: 375px дээр 6 хэмжээ нэг мөрөнд багтана, өргөн дэлгэцэнд жигд сунана */}
        <div
          role="group"
          aria-labelledby="size-label"
          className="mt-3 grid grid-cols-[repeat(auto-fit,minmax(3rem,1fr))] gap-2"
        >
          {product.sizes.map((s) => {
            const stock = findVariant(product, color, s)?.stock ?? 0;
            const disabled = stock === 0;
            const active = s === size;
            return (
              <button
                key={s}
                type="button"
                disabled={disabled}
                aria-disabled={disabled}
                aria-pressed={active}
                aria-label={disabled ? `${sizeLabel(s)} — sold out` : sizeLabel(s)}
                onClick={() => onSizeChange(s)}
                className={cn(
                  "h-12 rounded-full border px-2 text-sm font-medium tabular-nums transition-colors duration-300 ease-[var(--ease-out-soft)]",
                  active
                    ? "border-ink bg-ink text-ivory"
                    : "border-line-strong bg-ivory text-ink hover:border-ink",
                  disabled && cn("cursor-not-allowed border-line bg-transparent text-muted hover:border-line", SOLD_OUT_STRIKE),
                )}
              >
                {sizeLabel(s)}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
