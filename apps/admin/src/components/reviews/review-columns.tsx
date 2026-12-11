"use client";

import { StatusBadge } from "@/components/status-badge";
import { formatDate } from "@/lib/format";
import type { AdminColumnDef } from "@/lib/table";

import { RatingStars } from "./rating-stars";
import type { ProductNameRow, Review } from "./types";

/** Mongolian нэрийг урьтал болгоно, байхгүй бол англи, эцэст нь slug. */
export function productDisplayName(
  product: ProductNameRow | null | undefined,
  fallbackSlug?: string,
): string {
  const translations = product?.translations ?? [];
  const mn = translations.find((item) => item.locale === "mn");
  return mn?.name ?? translations[0]?.name ?? product?.slug ?? fallbackSlug ?? "—";
}

/** Урт текстийг хүснэгтэд багтаахын тулд товчилно. */
export function excerpt(text: string, max = 80): string {
  const clean = text.trim().replace(/\s+/g, " ");
  if (!clean) return "—";
  return clean.length > max ? `${clean.slice(0, max)}…` : clean;
}

export function reviewColumns({
  productNames,
}: {
  productNames: Map<string, ProductNameRow>;
}): AdminColumnDef<Review>[] {
  return [
    {
      id: "product",
      header: "Product",
      cell: ({ row }) => (
        <span className="block max-w-[16rem] truncate font-medium text-ink">
          {productDisplayName(
            productNames.get(row.original.productId),
            row.original.product?.slug,
          )}
        </span>
      ),
    },
    {
      id: "author",
      header: "Customer",
      cell: ({ row }) => (
        <span className="block max-w-[12rem] truncate text-ink-soft">
          {row.original.customer?.name || row.original.authorName || "Guest"}
        </span>
      ),
    },
    {
      id: "rating",
      header: "Rating",
      cell: ({ row }) => <RatingStars rating={row.original.rating} />,
    },
    {
      id: "body",
      header: "Review",
      // Тоймыг таслахаас өөр аргагүй — гэхдээ hover дээр бүтнээр нь үзүүлнэ,
      // эс бөгөөс ажилтан мөр бүрийг нээж уншихаас өөр сонголтгүй болно.
      cell: ({ row }) => (
        <span
          title={row.original.body}
          className="block max-w-[44rem] truncate text-ink-soft"
        >
          {excerpt(row.original.body)}
        </span>
      ),
    },
    {
      id: "createdAt",
      header: "Date",
      cell: ({ row }) => (
        <span className="whitespace-nowrap text-ink-soft">{formatDate(row.original.createdAt)}</span>
      ),
    },
    {
      id: "status",
      header: "Status",
      cell: ({ row }) => <StatusBadge status={row.original.status} />,
    },
  ];
}
