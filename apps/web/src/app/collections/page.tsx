import type { Metadata } from "next";
import { getCategories, getProducts } from "@/lib/catalog";
import { site } from "@/lib/site";
import { CategoryGrid } from "@/components/collection/category-grid";
import { CollectionHeader } from "@/components/collection/collection-header";

export const metadata: Metadata = {
  title: "All collections",
  description: `All ${site.name} collections: hoodies, tees, outerwear, knitwear, pants, accessories, new arrivals and sale.`,
};

export default function CollectionsPage() {
  const items = getCategories().map((category) => ({
    category,
    count: getProducts({ category: category.slug }).length,
  }));
  const total = getProducts().length;

  return (
    <>
      <CollectionHeader
        crumbs={[{ label: "Home", href: "/" }, { label: "Collections" }]}
        eyebrow={site.name}
        title="Collections"
        description="From base layers to outerwear — every collection in one place."
        meta={`${items.length} collections · ${total} products`}
      />
      <section className="container-page py-10 md:py-16" aria-label="All collections">
        <CategoryGrid items={items} />
      </section>
    </>
  );
}
