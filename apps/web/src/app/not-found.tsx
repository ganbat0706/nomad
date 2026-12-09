import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getCategories } from "@/lib/catalog";
import { ButtonLink } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Page not found",
  description: "The page you're looking for doesn't exist or has moved.",
};

export default function NotFound() {
  const suggestions = getCategories().slice(0, 6);

  return (
    <div className="container-page flex min-h-[70vh] flex-col justify-center py-20 md:py-28">
      <p className="eyebrow text-muted">Error</p>
      <h1 className="mt-4 font-display text-[6rem] font-black leading-none tracking-tight md:text-[12rem]">
        404
      </h1>
      <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted md:text-xl">
        This page doesn&apos;t exist, has moved, or the link is broken. Head back home or
        browse the collections.
      </p>

      <div className="mt-10 flex flex-wrap gap-3">
        <ButtonLink href="/">Back home</ButtonLink>
        <ButtonLink href="/collections" variant="secondary">
          Browse the shop
        </ButtonLink>
      </div>

      <nav aria-label="Suggested categories" className="mt-20 border-t border-line pt-8">
        <p className="eyebrow text-muted">Maybe you were looking for</p>
        <ul className="mt-4 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
          {suggestions.map((category) => (
            <li key={category.id}>
              <Link
                href={`/collections/${category.slug}`}
                className="group flex items-center justify-between gap-4 border-b border-line py-4 transition-colors hover:text-ink-soft"
              >
                <span className="font-medium">{category.name}</span>
                <ArrowUpRight
                  aria-hidden
                  className="size-4 text-muted transition-transform duration-500 ease-[var(--ease-out-soft)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
