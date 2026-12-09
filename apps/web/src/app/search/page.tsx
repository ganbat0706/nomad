import type { Metadata } from "next";
import { Suspense } from "react";
import { Breadcrumb } from "@/components/collection/collection-header";
import type { SearchParams } from "@/components/collection/filters";
import { ProductGridSkeleton } from "@/components/collection/results-skeleton";
import { SearchForm } from "@/components/collection/search-form";
import { SearchResults } from "@/components/collection/search-results";

export const metadata: Metadata = {
  title: "Search",
  description: "Search by product name, material or type.",
  robots: { index: false },
};

/**
 * Толгой статик. SearchForm нь useSearchParams (одоогийн утгыг харуулахад),
 * SearchResults нь searchParams уншдаг тул тус тусдаа Suspense дотор.
 * Формын fallback нь хоосон форм өөрөө — хэрэглэгч шууд бичиж эхлэх боломжтой.
 */
export default function SearchPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  return (
    <>
      {/* CollectionHeader-тэй ижил хэмнэл: breadcrumb → eyebrow → гарчгийн оронд хайлтын талбар */}
      <header className="container-page pt-5 md:pt-8">
        <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Search" }]} />
        <p className="eyebrow mb-4 mt-10 text-muted md:mt-16">Search</p>
        <Suspense fallback={<SearchFormFallback />}>
          <SearchForm className="max-w-3xl" />
        </Suspense>
      </header>

      <section className="container-page py-8 md:py-12" aria-label="Search results">
        <Suspense fallback={<ProductGridSkeleton />}>
          <SearchResults searchParams={searchParams} />
        </Suspense>
      </section>
    </>
  );
}

function SearchFormFallback() {
  return (
    <form role="search" action="/search" method="get" className="relative max-w-3xl">
      <label htmlFor="search-fallback" className="sr-only">
        Search products
      </label>
      <input
        id="search-fallback"
        name="q"
        type="search"
        placeholder="Hoodies, cashmere, beanies…"
        className="h-14 w-full border-b border-ink bg-transparent pr-14 font-display text-xl tracking-tight placeholder:text-line-strong focus:outline-none md:h-20 md:text-4xl"
      />
    </form>
  );
}
