import { PermissionDenied } from "@/components/permission-denied";
import { PageHeader } from "@/components/page-header";
import { ProductForm } from "@/components/products/product-form";
import { requireSession } from "@/lib/auth";
import { hasPermission } from "@/lib/permissions";

import { loadCategoryOptions } from "../products-query";

/** New product. Variantыг үүсгэсний дараа засах хуудсан дээр нэмнэ. */
export default async function NewProductPage() {
  const session = await requireSession();
  const canCreate = hasPermission(session.permissions, "product.create");

  if (!canCreate) {
    return (
      <PermissionDenied
        title="New product"
        description="You do not have permission to create products. Contact your system administrator."
      />
    );
  }

  const categories = await loadCategoryOptions();

  return (
    <>
      <PageHeader
        title="New product"
        description="Fill in the basics, translations, images and options."
      />
      <ProductForm
        product={null}
        categories={categories.options}
        categoryError={categories.error}
        canSave
      />
    </>
  );
}
