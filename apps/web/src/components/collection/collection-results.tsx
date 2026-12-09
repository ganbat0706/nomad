import { getAllColors, getAllSizes, getProducts } from "@/lib/catalog";
import type { Category } from "@/lib/types";
import { ProductCard } from "@/components/product/product-card";
import { ActiveFilters } from "./active-filters";
import { EmptyState } from "./empty-state";
import { FilterNavProvider } from "./filter-nav-provider";
import { FilterPanel } from "./filter-panel";
import { parseFilters, toQuery, type SearchParams } from "./filters";
import { MobileFilterSheet } from "./mobile-filter-sheet";
import { ResultsGrid } from "./results-grid";
import { SortSelect } from "./sort-select";

/**
 * Ангиллын динамик хэсэг. `searchParams`-ыг энд л уншдаг тул хуудасны бүрхүүл
 * статик үлдэж, зөвхөн энэ хэсэг Suspense дотор стримлэгдэнэ.
 */
export async function CollectionResults({
  category,
  searchParams,
}: {
  category: Category;
  searchParams: Promise<SearchParams>;
}) {
  const filters = parseFilters(await searchParams);
  const products = getProducts(toQuery(filters, { category: category.slug }));
  const colors = getAllColors();
  const sizes = getAllSizes();

  return (
    <FilterNavProvider>
      <div className="lg:grid lg:grid-cols-[13rem_1fr] lg:gap-12 xl:grid-cols-[15rem_1fr] xl:gap-16">
        <aside className="hidden lg:block" aria-label="Filters">
          {/* Sticky offset = header (80px) + 16px; дээд мөрийн шугамтай зэрэгцэнэ */}
          <div className="sticky top-24">
            <FilterPanel colors={colors} sizes={sizes} filters={filters} />
          </div>
        </aside>

        <div className="min-w-0">
          <ResultsGrid
            count={products.length}
            start={
              <MobileFilterSheet
                colors={colors}
                sizes={sizes}
                filters={filters}
                resultCount={products.length}
              />
            }
            end={<SortSelect filters={filters} />}
            chips={<ActiveFilters filters={filters} colors={colors} />}
          >
            {products.length === 0 ? (
              <EmptyState actionHref={`/collections/${category.slug}`} />
            ) : (
              products.map((product, i) => (
                <ProductCard key={product.id} product={product} priority={i < 4} />
              ))
            )}
          </ResultsGrid>
        </div>
      </div>
    </FilterNavProvider>
  );
}
