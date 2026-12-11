import { CircleExclamationPoint, ShieldX } from "lucide-react";

import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { ProductDeleteButton } from "@/components/products/product-delete-button";
import { ProductForm } from "@/components/products/product-form";
import { ProductVariantsSection } from "@/components/products/product-variants-section";
import { StatusBadge } from "@/components/status-badge";
import { ButtonLink } from "@/components/ui/button";
import { requireSession } from "@/lib/auth";
import { hasPermission } from "@/lib/permissions";

import { loadCategoryOptions, loadProduct } from "../products-query";
import { productName } from "../types";

/** Барааг засах — үндсэн форм ба хувилбарын хүснэгт. */
export default async function EditProductPage({ params }: PageProps<"/products/[id]">) {
  const session = await requireSession();
  const canList = hasPermission(session.permissions, "product.list");
  const canCreate = hasPermission(session.permissions, "product.create");
  const canUpdate = hasPermission(session.permissions, "product.update");
  const canDelete = hasPermission(session.permissions, "product.delete");

  if (!canList) {
    return (
      <>
        <PageHeader title="Products" />
        <div className="panel">
          <EmptyState
            icon={ShieldX}
            title="Not permitted"
            description="You do not have permission to view this product."
          />
        </div>
      </>
    );
  }

  const { id } = await params;
  const [{ product, error }, categories] = await Promise.all([
    loadProduct(id),
    loadCategoryOptions(),
  ]);

  if (!product) {
    return (
      <>
        <PageHeader
          title="Products"
          actions={
            <ButtonLink href="/products" variant="secondary" size="sm">
              Back to list
            </ButtonLink>
          }
        />
        <div className="panel">
          <EmptyState
            icon={CircleExclamationPoint}
            title="Product not found"
            description={error ?? "This product has been deleted or the URL is wrong."}
          />
        </div>
      </>
    );
  }

  const name = productName(product);

  return (
    <>
      <PageHeader
        title={name}
        description={`Slug: ${product.slug}`}
        actions={
          <div className="flex items-center gap-2">
            <StatusBadge status={product.status} />
            {canDelete ? <ProductDeleteButton productId={product.id} productName={name} /> : null}
          </div>
        }
      />

      <div className="space-y-4">
        <ProductForm
          product={product}
          categories={categories.options}
          categoryError={categories.error}
          canSave={canUpdate}
        />

        <ProductVariantsSection
          product={product}
          canCreate={canCreate}
          canUpdate={canUpdate}
          canDelete={canDelete}
        />
      </div>
    </>
  );
}
