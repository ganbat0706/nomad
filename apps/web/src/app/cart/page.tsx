import type { Metadata } from "next";
import { getFeaturedProducts } from "@/lib/catalog";
import { ProductCard } from "@/components/product/product-card";
import { CartView } from "@/components/cart/cart-view";

export const metadata: Metadata = {
  title: "Cart",
  description: "The items you have picked.",
};

export default function CartPage() {
  const featured = getFeaturedProducts(4);

  return (
    <div className="container-page py-12 md:py-20">
      <h1 className="font-display text-3xl tracking-tight md:text-4xl">Cart</h1>
      <div className="mt-8 md:mt-12">
        <CartView
          suggestions={
            <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4 md:gap-x-6">
              {featured.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          }
        />
      </div>
    </div>
  );
}
