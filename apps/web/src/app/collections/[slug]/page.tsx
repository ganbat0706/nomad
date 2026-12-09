import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getCategories, getCategoryBySlug, getProducts } from "@/lib/catalog";
import { site } from "@/lib/site";
import { CollectionHeader } from "@/components/collection/collection-header";
import { CollectionResults } from "@/components/collection/collection-results";
import type { SearchParams } from "@/components/collection/filters";
import { CollectionResultsSkeleton } from "@/components/collection/results-skeleton";

interface Props {
  params: Promise<{ slug: string }>;
  searchParams: Promise<SearchParams>;
}

export function generateStaticParams() {
  return getCategories().map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const category = getCategoryBySlug((await params).slug);
  if (!category) return { title: "Collection not found" };
  return {
    title: category.name,
    description: `${category.name} — ${category.description} ${site.fullName}.`,
    openGraph: {
      title: `${category.name} | ${site.name}`,
      description: category.description,
      images: [{ url: category.image }],
    },
  };
}

/**
 * Бүрхүүл (толгой, breadcrumb, ангиллын нийт тоо) статик — searchParams-ыг
 * зөвхөн CollectionResults уншдаг тул шүүлтүүрийн үр дүн л стримлэгдэнэ.
 */
export default async function CollectionPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const category = getCategoryBySlug(slug);
  if (!category) notFound();

  const total = getProducts({ category: slug }).length;

  return (
    <>
      <CollectionHeader
        crumbs={[
          { label: "Home", href: "/" },
          { label: "Collections", href: "/collections" },
          { label: category.name },
        ]}
        eyebrow={category.group === "collection" ? "Collection" : "Shop"}
        title={category.name}
        description={category.description}
        meta={`${total} ${total === 1 ? "product" : "products"}`}
      />
      <section className="container-page py-8 md:py-12" aria-label={`${category.name} — products`}>
        <Suspense fallback={<CollectionResultsSkeleton />}>
          <CollectionResults category={category} searchParams={searchParams} />
        </Suspense>
      </section>
    </>
  );
}
