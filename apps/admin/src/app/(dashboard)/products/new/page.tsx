import { PermissionDenied } from "@/components/permission-denied";
import { PageHeader } from "@/components/page-header";
import { ProductForm } from "@/components/products/product-form";
import { requireSession } from "@/lib/auth";
import { hasPermission } from "@/lib/permissions";

import { loadCategoryOptions } from "../products-query";

/** Шинэ бараа. Хувилбарыг үүсгэсний дараа засах хуудсан дээр нэмнэ. */
export default async function NewProductPage() {
  const session = await requireSession();
  const canCreate = hasPermission(session.permissions, "product.create");

  if (!canCreate) {
    return (
      <PermissionDenied
        title="Шинэ бараа"
        description="Бараа үүсгэх эрх танд олгогдоогүй байна. Системийн админд хандана уу."
      />
    );
  }

  const categories = await loadCategoryOptions();

  return (
    <>
      <PageHeader
        title="Шинэ бараа"
        description="Үндсэн мэдээлэл, орчуулга, зураг, сонголтыг бөглөнө үү."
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
