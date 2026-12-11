import { SearchX } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";

/** Шүүлтүүрт тохирох бараа олдоогүй үед — яагаад хоосон, яаж гарахыг хэлнэ */
export function EmptyState({
  title = "No products match your filters",
  description = "Nothing matches the selected color, size and price right now. Try removing a filter or two.",
  actionHref,
  actionLabel = "Clear filters",
}: {
  title?: string;
  description?: string;
  actionHref: string;
  actionLabel?: string;
}) {
  return (
    <div className="flex flex-col items-center border border-dashed border-line-strong px-6 py-20 text-center md:py-28">
      <span aria-hidden className="flex size-12 items-center justify-center rounded-full bg-ivory text-muted">
        <SearchX className="size-5" strokeWidth={1.5} />
      </span>
      <p className="mt-6 font-display text-xl font-medium tracking-tight text-balance md:text-2xl">{title}</p>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-muted">{description}</p>
      <ButtonLink href={actionHref} variant="secondary" className="mt-8">
        {actionLabel}
      </ButtonLink>
    </div>
  );
}
