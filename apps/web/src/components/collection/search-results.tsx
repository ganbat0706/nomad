import { getFeaturedProducts, getProducts } from "@/lib/catalog";
import type { Product } from "@/lib/types";
import { ProductCard } from "@/components/product/product-card";
import { EmptyState } from "./empty-state";
import type { SearchParams } from "./filters";
import { ResultsGrid } from "./results-grid";

/** ResultsGrid-тэй ижил зай — хайлтын санал болгох сүлжээ ч нэг хэмнэлтэй */
function Grid({ products }: { products: Product[] }) {
  return (
    <div className="grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-3 md:gap-x-6 md:gap-y-12 xl:grid-cols-4">
      {products.map((product, i) => (
        <ProductCard key={product.id} product={product} priority={i < 4} />
      ))}
    </div>
  );
}

/** Хайлт хоосон эсвэл үр дүнгүй үед санал болгох онцлох бараанууд */
function Suggestions({ title }: { title: string }) {
  return (
    <section aria-labelledby="suggestions-title" className="mt-16 md:mt-24">
      <div className="mb-8 flex items-end justify-between gap-6 md:mb-10">
        <div>
          <p className="eyebrow text-muted">Recommended</p>
          <h2
            id="suggestions-title"
            className="mt-2 font-display text-2xl font-bold tracking-tight md:text-3xl"
          >
            {title}
          </h2>
        </div>
      </div>
      <Grid products={getFeaturedProducts(8)} />
    </section>
  );
}

/** `?q=`-г энд л уншина — хуудасны толгой статик үлдэнэ */
export async function SearchResults({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const sp = await searchParams;
  const raw = Array.isArray(sp.q) ? sp.q[0] : sp.q;
  const q = (raw ?? "").trim();

  if (!q) {
    return (
      <>
        <p className="text-sm text-muted">Search by product name, material or type.</p>
        <Suggestions title="Featured products" />
      </>
    );
  }

  const products = getProducts({ search: q });

  if (products.length === 0) {
    return (
      <>
        <EmptyState
          title={`No results for “${q}”`}
          description="Try a different search — for example a product type (hoodie, pants) or a material (cashmere, cotton)."
          actionHref="/collections"
          actionLabel="Browse all collections"
        />
        <Suggestions title="You may also like" />
      </>
    );
  }

  return (
    <ResultsGrid
      count={products.length}
      start={
        <p className="text-sm text-muted">
          Results for “<span className="font-medium text-ink">{q}</span>”
        </p>
      }
    >
      {products.map((product, i) => (
        <ProductCard key={product.id} product={product} priority={i < 4} />
      ))}
    </ResultsGrid>
  );
}
