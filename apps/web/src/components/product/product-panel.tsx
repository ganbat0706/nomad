"use client";

import { useState } from "react";
import Link from "next/link";
import { RotateCcw, Star, Truck } from "lucide-react";
import type { Product, SizeValue, Variant } from "@/lib/types";
import { findVariant } from "@/lib/catalog";
import { discountPercent, formatPrice } from "@/lib/format";
import { site } from "@/lib/site";
import { cn } from "@/lib/cn";
import { Badge } from "@/components/ui/badge";
import { VariantSelector } from "./variant-selector";
import { AddToCart } from "./add-to-cart";

const LOW_STOCK_THRESHOLD = 5;

/**
 * Барааны мэдээллийн баруун панел. Өнгө/хэмжээний сонголтын төлөв зөвхөн энд
 * амьдарна — хуудас өөрөө Server Component хэвээр үлдэнэ.
 *
 * Бүтэц (дээрээс доош жин буурна): нэр → үнэ/үнэлгээ → сонголт → үйлдэл → нөхцөл.
 */
export function ProductPanel({
  product,
  categoryName,
}: {
  product: Product;
  categoryName?: string;
}) {
  const [color, setColor] = useState(product.colors[0]?.value ?? "");
  // Нэг хэмжээтэй бараанд хэрэглэгчээс сонголт шаардахгүй
  const [size, setSize] = useState<SizeValue | null>(
    product.sizes.length === 1 ? product.sizes[0] : null,
  );

  const variant = size ? findVariant(product, color, size) : undefined;
  const price = variant?.price ?? product.price;
  const compareAt = variant ? variant.compareAtPrice : product.compareAtPrice;
  const discount = discountPercent(price, compareAt);

  const handleColorChange = (next: string) => {
    setColor(next);
    // Шинэ өнгөнд өмнө сонгосон хэмжээ дууссан бол сонголтыг цэвэрлэж дахин сонгуулна
    const stillAvailable = size ? (findVariant(product, next, size)?.stock ?? 0) > 0 : true;
    if (!stillAvailable && product.sizes.length > 1) setSize(null);
  };

  return (
    <div className="flex flex-col">
      <header>
        {categoryName && (
          <Link
            href={`/collections/${product.categorySlug}`}
            className="eyebrow text-muted transition-colors duration-300 hover:text-ink"
          >
            {categoryName}
          </Link>
        )}
        <h1 className="mt-3 font-display text-3xl font-bold leading-[1.05] tracking-tight text-balance md:text-4xl">
          {product.name}
        </h1>
        <p className="mt-2 text-sm text-muted">{product.subtitle}</p>
      </header>

      <div className="mt-6 flex flex-col gap-2.5">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <span className={cn("text-2xl font-medium tabular-nums", discount !== null && "text-accent")}>
            {formatPrice(price)}
          </span>
          {compareAt !== null && discount !== null && (
            <>
              <s className="text-base tabular-nums text-muted">{formatPrice(compareAt)}</s>
              <Badge tone="accent">-{discount}%</Badge>
            </>
          )}
        </div>
        <Rating rating={product.rating} count={product.reviewCount} />
      </div>

      <div className="mt-7 border-t border-line pt-7">
        <VariantSelector
          product={product}
          color={color}
          size={size}
          onColorChange={handleColorChange}
          onSizeChange={setSize}
        />
      </div>

      <div className="mt-7 flex flex-col gap-3">
        <StockStatus variant={variant} />
        <AddToCart product={product} color={color} size={size} variant={variant} />
      </div>

      <ul className="mt-8 divide-y divide-line border-y border-line text-xs text-muted">
        <li className="flex items-center gap-3 py-3">
          <Truck aria-hidden className="size-4 shrink-0" />
          <span>
            Free shipping on orders over {formatPrice(site.freeShippingAbove)} · 1–2 days in
            Ulaanbaatar
          </span>
        </li>
        <li className="flex items-center gap-3 py-3">
          <RotateCcw aria-hidden className="size-4 shrink-0" />
          <span>Exchanges and returns within 14 days</span>
        </li>
      </ul>
    </div>
  );
}

/** Сонгосон variant-ын үлдэгдэл — өнгөт цэг + богино текст. Сонголтгүй үед зай эзлэхгүй. */
function StockStatus({ variant }: { variant: Variant | undefined }) {
  if (!variant) return null;
  const low = variant.stock > 0 && variant.stock <= LOW_STOCK_THRESHOLD;
  const out = variant.stock === 0;
  const text = out ? "This option is sold out" : low ? `Only ${variant.stock} left` : "In stock";

  return (
    <p
      role="status"
      className={cn(
        "flex items-center gap-2 text-sm",
        out ? "text-muted" : low ? "font-medium text-accent" : "text-success",
      )}
    >
      <span
        aria-hidden
        className={cn(
          "size-1.5 rounded-full",
          out ? "bg-line-strong" : low ? "bg-accent" : "bg-success",
        )}
      />
      {text}
    </p>
  );
}

function Rating({ rating, count }: { rating: number; count: number }) {
  const filled = Math.round(rating);
  return (
    <div className="flex items-center gap-2 text-xs">
      <span role="img" aria-label={`Rated ${rating} out of 5`} className="flex items-center gap-0.5">
        {Array.from({ length: 5 }, (_, i) => (
          <Star
            key={i}
            aria-hidden
            className={cn("size-3.5", i < filled ? "fill-ink text-ink" : "text-line-strong")}
          />
        ))}
      </span>
      <span className="font-medium tabular-nums">{rating.toFixed(1)}</span>
      <span className="text-muted">· {count} reviews</span>
    </div>
  );
}
