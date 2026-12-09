"use client";

import { useId, useTransition, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { cn } from "@/lib/cn";

/**
 * Хайлтын талбар. `action="/search"` байгаа тул JS-гүй ч ажиллана; JS-тэй үед
 * router.push-ээр бүтэн хуудас дахин ачаалахгүй шилжинэ.
 * `useSearchParams` ашигладаг тул Suspense дотор байх ёстой.
 */
export function SearchForm({ className }: { className?: string }) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const id = useId();
  const q = searchParams.get("q") ?? "";

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const value = (new FormData(e.currentTarget).get("q") as string).trim();
    startTransition(() => {
      router.push(value ? `/search?q=${encodeURIComponent(value)}` : "/search");
    });
  }

  return (
    <form
      role="search"
      action="/search"
      method="get"
      onSubmit={onSubmit}
      aria-busy={isPending}
      className={cn("relative", className)}
    >
      <label htmlFor={id} className="sr-only">
        Search products
      </label>
      <input
        key={q}
        id={id}
        name="q"
        type="search"
        defaultValue={q}
        placeholder="Hoodies, cashmere, beanies…"
        autoComplete="off"
        enterKeyHint="search"
        className="h-14 w-full border-b border-ink bg-transparent pr-14 font-display text-xl tracking-tight placeholder:text-line-strong focus:outline-none md:h-20 md:text-4xl"
      />
      <button
        type="submit"
        aria-label="Search"
        className="absolute right-0 top-1/2 flex size-12 -translate-y-1/2 items-center justify-center text-ink transition-colors hover:text-muted"
      >
        <Search className="size-5 md:size-6" aria-hidden />
      </button>
    </form>
  );
}
