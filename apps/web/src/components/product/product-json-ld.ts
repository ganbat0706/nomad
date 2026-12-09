import type { Product } from "@/lib/types";
import { site } from "@/lib/site";

/** `app/layout.tsx` дахь metadataBase-тэй ижил — JSON-LD-д бүтэн URL шаардлагатай */
const BASE_URL = "https://nomadproject.mn";

/**
 * schema.org Product бүтэц — Google-д үнэ, үлдэгдэл, үнэлгээ харуулахад.
 * `<` тэмдэгтийг escape хийж буцаана, учир нь inline `<script>` дотор
 * тухайн тэмдэгт таг хаах эрсдэлтэй.
 */
export function productJsonLd(product: Product): string {
  const inStock = product.variants.some((v) => v.stock > 0);

  const data = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    image: product.images,
    sku: product.variants[0]?.sku,
    brand: { "@type": "Brand", name: site.fullName },
    color: product.colors.map((c) => c.name).join(", "),
    offers: {
      "@type": "Offer",
      url: `${BASE_URL}/products/${product.slug}`,
      priceCurrency: site.currency,
      price: product.price,
      availability: inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
    },
    aggregateRating:
      product.reviewCount > 0
        ? {
            "@type": "AggregateRating",
            ratingValue: product.rating,
            reviewCount: product.reviewCount,
            bestRating: 5,
            worstRating: 1,
          }
        : undefined,
  };

  return JSON.stringify(data).replace(/</g, "\\u003c");
}
