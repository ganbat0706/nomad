"use client";

import { useId, useState, type ReactNode } from "react";
import { Plus } from "lucide-react";
import type { Product } from "@/lib/types";
import { formatPrice } from "@/lib/format";
import { site } from "@/lib/site";
import { cn } from "@/lib/cn";

interface AccordionItem {
  id: string;
  title: string;
  content: ReactNode;
}

function buildItems(product: Product): AccordionItem[] {
  return [
    {
      id: "description",
      title: "Description",
      content: <p>{product.description}</p>,
    },
    {
      id: "details",
      title: "Details",
      content: (
        <ul className="list-disc space-y-1 pl-4 marker:text-line-strong">
          {product.details.map((d) => (
            <li key={d}>{d}</li>
          ))}
        </ul>
      ),
    },
    {
      id: "shipping",
      title: "Shipping & returns",
      content: (
        <div className="space-y-2">
          <p>
            Delivery takes 1–2 business days in Ulaanbaatar and 3–5 days elsewhere in Mongolia.
            Shipping is free on orders over {formatPrice(site.freeShippingAbove)}; otherwise it is
            calculated in your cart.
          </p>
          <p>
            Unworn items with tags attached can be exchanged or returned within 14 days of
            delivery. Sale items are exchange only.
          </p>
        </div>
      ),
    },
  ];
}

/** Барааны нэмэлт мэдээлэл. Нэг л хэсэг нээлттэй байна; эхнийх нь анхнаасаа нээлттэй. */
export function ProductAccordion({ product }: { product: Product }) {
  const items = buildItems(product);
  const [openId, setOpenId] = useState<string | null>(items[0].id);
  const baseId = useId();

  return (
    <div className="mt-8">
      {items.map((item) => {
        const expanded = openId === item.id;
        const buttonId = `${baseId}-${item.id}-button`;
        const panelId = `${baseId}-${item.id}-panel`;
        return (
          <div key={item.id} className="border-b border-line">
            <h2 className="text-sm font-medium">
              <button
                type="button"
                id={buttonId}
                aria-expanded={expanded}
                aria-controls={panelId}
                onClick={() => setOpenId(expanded ? null : item.id)}
                className="flex min-h-12 w-full items-center justify-between gap-4 py-3 text-left transition-colors duration-300 hover:text-muted"
              >
                {item.title}
                <Plus
                  aria-hidden
                  className={cn(
                    "size-4 shrink-0 transition-transform duration-500 ease-[var(--ease-out-soft)]",
                    expanded && "rotate-45",
                  )}
                />
              </button>
            </h2>
            {/* grid-rows 0fr→1fr: өндрийг мэдэхгүйгээр зөөлөн нээгдэнэ */}
            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              aria-hidden={!expanded}
              inert={!expanded}
              className={cn(
                "grid transition-[grid-template-rows] duration-500 ease-[var(--ease-out-soft)]",
                expanded ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
              )}
            >
              <div className="overflow-hidden">
                <div className="pb-5 text-sm leading-relaxed text-muted">{item.content}</div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
