import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCategoryBySlug, getProductBySlug, getRelatedProducts, products } from "@/lib/catalog";
import { site } from "@/lib/site";
import { Breadcrumb } from "@/components/collection/collection-header";
import { Gallery } from "@/components/product/gallery";
import { ProductPanel } from "@/components/product/product-panel";
import { ProductAccordion } from "@/components/product/product-accordion";
import { RelatedProducts } from "@/components/product/related-products";
import { productJsonLd } from "@/components/product/product-json-ld";

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

/** Бүх барааг build үед урьдчилан бэлтгэнэ — хуудас бүр статик HTML болно */
export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) return { title: "Product not found" };

  return {
    title: product.name,
    description: product.description,
    alternates: { canonical: `/products/${product.slug}` },
    openGraph: {
      type: "website",
      title: `${product.name} | ${site.name}`,
      description: product.description,
      url: `/products/${product.slug}`,
      images: [{ url: product.images[0], alt: product.name }],
    },
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) notFound();

  const category = getCategoryBySlug(product.categorySlug);
  const related = getRelatedProducts(product, 4);

  return (
    <>
      <script
        type="application/ld+json"
        // JSON доторх "<" тэмдэгтийг escape хийж script таг хаагдахаас сэргийлнэ
        dangerouslySetInnerHTML={{ __html: productJsonLd(product) }}
      />

      <div className="container-page pt-5 pb-20 md:pt-8 md:pb-28">
        <div className="mb-5 md:mb-8">
          <Breadcrumb
            items={[
              { label: "Home", href: "/" },
              { label: "Collections", href: "/collections" },
              ...(category ? [{ label: category.name, href: `/collections/${category.slug}` }] : []),
              { label: product.name },
            ]}
          />
        </div>

        <div className="grid gap-10 lg:grid-cols-12 lg:gap-x-12 xl:gap-x-16">
          <div className="lg:col-span-7">
            <Gallery images={product.images} name={product.name} />
          </div>

          <div className="lg:col-span-5">
            {/* Панелийн sticky offset = header (80px) + 16px амьсгалах зай */}
            <div className="lg:sticky lg:top-24">
              <ProductPanel product={product} categoryName={category?.name} />
              <ProductAccordion product={product} />
            </div>
          </div>
        </div>
      </div>

      <RelatedProducts products={related} />
    </>
  );
}
