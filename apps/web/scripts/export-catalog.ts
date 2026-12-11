/**
 * Storefront-ын mock каталогийг backend-ийн `seed-demo` уншдаг JSON болгож гаргана.
 *
 * Яагаад: демо өгөгдөл нэг эх сурвалжаас тэжээгдэх ёстой. Go дотор каталогийг
 * дахин бичвэл хоёр газар зөрөх болно.
 *
 *   npx tsx scripts/export-catalog.ts
 *   node --experimental-strip-types scripts/export-catalog.ts
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { categories, products } from "../src/lib/catalog.ts";

const OUT = resolve(
  import.meta.dirname,
  "../../../backend/core-admin/cmd/seed-demo/data/catalog.json",
);

const payload = {
  generatedFrom: "apps/web/src/lib/catalog.ts",
  categories: categories.map((category) => ({
    slug: category.slug,
    name: category.name,
    description: category.description,
    image: category.image,
    sortOrder: category.sortOrder,
  })),
  products: products.map((product) => ({
    slug: product.slug,
    name: product.name,
    subtitle: product.subtitle,
    description: product.description,
    details: product.details,
    categorySlug: product.categorySlug,
    price: product.price,
    compareAtPrice: product.compareAtPrice ?? 0,
    isFeatured: product.isFeatured,
    images: product.images,
    colors: product.colors.map((color) => ({
      name: color.name,
      value: color.value,
      hex: color.hex,
    })),
    sizes: product.sizes,
    variants: product.variants.map((variant) => ({
      sku: variant.sku,
      color: variant.color,
      size: variant.size,
      price: variant.price,
      compareAtPrice: variant.compareAtPrice ?? 0,
      stock: variant.stock,
    })),
  })),
};

mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, `${JSON.stringify(payload, null, 2)}\n`, "utf8");

console.log(
  `catalog.json: ${payload.categories.length} categories, ${payload.products.length} products, ` +
    `${payload.products.reduce((sum, p) => sum + p.variants.length, 0)} variants`,
);
