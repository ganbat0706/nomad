"use client";

import { useState } from "react";
import Image from "next/image";
import { ChevronDown } from "lucide-react";
import type { CartLine } from "@/lib/types";
import { formatPrice, sizeLabel } from "@/lib/format";
import { cn } from "@/lib/cn";
import { CartTotals } from "@/components/cart/cart-totals";

/**
 * Захиалгын тойм. Desktop дээр баруун талд наалдмал, утсан дээр дээр талд
 * хураангуй — товшиход задарна, ингэснээр форм нь дэлгэцийн дийлэнхийг эзэлнэ.
 */
export function OrderSummary({
  lines,
  itemCount,
  subtotal,
  shipping,
  total,
}: {
  lines: CartLine[];
  itemCount: number;
  subtotal: number;
  shipping: number;
  total: number;
}) {
  const [open, setOpen] = useState(false);

  return (
    <aside className="border border-line bg-ivory lg:sticky lg:top-24" aria-label="Order summary">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls="order-summary-lines"
        className="flex w-full items-center justify-between p-5 text-left lg:hidden"
      >
        <span className="text-sm font-medium">
          Order summary <span className="text-muted">({itemCount})</span>
        </span>
        <span className="flex items-center gap-2 text-sm">
          {formatPrice(total)}
          <ChevronDown
            className={cn("size-4 transition-transform duration-300", open && "rotate-180")}
            aria-hidden
          />
        </span>
      </button>
      <h2 className="hidden p-6 pb-0 font-display text-base tracking-tight lg:block">
        Order summary <span className="ml-1 text-sm font-normal text-muted">({itemCount})</span>
      </h2>

      <div id="order-summary-lines" className={cn("px-5 pb-5 lg:block lg:px-6 lg:pb-6", !open && "hidden")}>
        <ul className="divide-y divide-line border-y border-line lg:mt-6">
          {lines.map((line) => (
            <li key={line.key} className="flex items-center gap-3 py-3">
              <div className="relative aspect-[3/4] w-12 shrink-0 overflow-hidden bg-line/40">
                <Image src={line.image} alt={line.name} fill sizes="48px" className="object-cover" />
                <span className="absolute -right-0 -top-0 flex min-w-5 items-center justify-center bg-ink px-1 text-[10px] leading-5 text-ivory">
                  {line.quantity}
                </span>
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm">{line.name}</p>
                <p className="text-xs text-muted">
                  {line.color} · {sizeLabel(line.size)}
                </p>
              </div>
              <p className="shrink-0 text-sm tabular-nums">{formatPrice(line.price * line.quantity)}</p>
            </li>
          ))}
        </ul>
        <CartTotals subtotal={subtotal} shipping={shipping} total={total} className="mt-5" />
      </div>
    </aside>
  );
}
