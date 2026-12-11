"use client";

import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, X } from "lucide-react";
import type { CartLine } from "@/lib/types";
import { formatPrice, sizeLabel } from "@/lib/format";
import { cn } from "@/lib/cn";
import { useCart } from "@/components/cart/cart-provider";

/**
 * Сагсны нэг мөр. Хажуугийн цонхонд "compact", /cart хуудсанд "wide" хэлбэрээр
 * харагдана — өгөгдөл, үйлдэл нь ижил тул нэг компонент.
 */
export function CartLineItem({
  line,
  variant = "compact",
  onNavigate,
}: {
  line: CartLine;
  variant?: "compact" | "wide";
  /** Барааны холбоос дээр дарахад (жишээ нь цонх хаахад) дуудагдана */
  onNavigate?: () => void;
}) {
  const { setQuantity, removeLine } = useCart();
  const wide = variant === "wide";
  const atMax = line.quantity >= line.maxQuantity;

  return (
    <li className={cn("flex gap-4", wide ? "py-6 md:gap-6" : "py-4")}>
      <Link
        href={`/products/${line.slug}`}
        onClick={onNavigate}
        className={cn(
          "relative shrink-0 overflow-hidden bg-line/40",
          wide ? "aspect-[3/4] w-24 md:w-32" : "aspect-[3/4] w-20",
        )}
      >
        <Image
          src={line.image}
          alt={line.name}
          fill
          sizes={wide ? "128px" : "80px"}
          className="object-cover"
        />
      </Link>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <Link
              href={`/products/${line.slug}`}
              onClick={onNavigate}
              className={cn("block font-medium leading-snug hover:text-muted", wide ? "text-base" : "text-sm")}
            >
              {line.name}
            </Link>
            <p className="mt-1 text-xs text-muted">
              {line.color} · {sizeLabel(line.size)}
            </p>
          </div>
          <button
            type="button"
            onClick={() => removeLine(line.key)}
            aria-label={`Remove ${line.name} from cart`}
            className="-mr-1 -mt-1 p-1 text-muted transition-colors hover:text-ink"
          >
            <X className="size-4" aria-hidden />
          </button>
        </div>

        <div className="mt-auto flex items-end justify-between gap-3 pt-3">
          <QuantityStepper
            value={line.quantity}
            max={line.maxQuantity}
            name={line.name}
            onChange={(q) => setQuantity(line.key, q)}
          />
          <div className="text-right text-sm">
            <p className="font-medium">{formatPrice(line.price * line.quantity)}</p>
            {line.quantity > 1 && (
              <p className="text-xs text-muted">{formatPrice(line.price)} each</p>
            )}
          </div>
        </div>
        {atMax && (
          <p className="mt-2 text-[11px] text-muted">Only {line.maxQuantity} left in stock</p>
        )}
      </div>
    </li>
  );
}

function QuantityStepper({
  value,
  max,
  name,
  onChange,
}: {
  value: number;
  max: number;
  name: string;
  onChange: (next: number) => void;
}) {
  const btn =
    "flex size-9 items-center justify-center text-ink transition-colors hover:bg-ivory disabled:opacity-30 disabled:hover:bg-transparent";

  return (
    <div
      className="inline-flex items-center border border-line-strong"
      role="group"
      aria-label={`${name} quantity`}
    >
      <button
        type="button"
        onClick={() => onChange(value - 1)}
        aria-label="Decrease quantity"
        className={btn}
      >
        <Minus className="size-3.5" aria-hidden />
      </button>
      <span className="w-8 text-center text-sm tabular-nums" aria-live="polite">
        {value}
      </span>
      <button
        type="button"
        onClick={() => onChange(value + 1)}
        disabled={value >= max}
        aria-label="Increase quantity"
        className={btn}
      >
        <Plus className="size-3.5" aria-hidden />
      </button>
    </div>
  );
}
