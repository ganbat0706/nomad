import { Plus } from "lucide-react";

import { PermissionDenied } from "@/components/permission-denied";
import { PageHeader } from "@/components/page-header";
import { ButtonLink } from "@/components/ui/button";
import { requireSession } from "@/lib/auth";
import { hasPermission } from "@/lib/permissions";

import { parseProductListParams } from "./list-params";
import { loadCategoryOptions, loadProductList } from "./products-query";
import { ProductsTable } from "./products-table";

/**
 * Барааны жагсаалт. Хайлт, хуудаслалт, эрэмбийг backend хийдэг тул тэдгээр
 * нь URL-ийн параметрээр явж, хуудас сервер талдаа дахин ачаална.
 */
export default async function ProductsPage({ searchParams }: PageProps<"/products">) {
  const session = await requireSession();
  const canList = hasPermission(session.permissions, "product.list");
  const canCreate = hasPermission(session.permissions, "product.create");
  const canUpdate = hasPermission(session.permissions, "product.update");
  const canDelete = hasPermission(session.permissions, "product.delete");

  if (!canList) {
    return (
      <PermissionDenied
        title="Products"
        description="You do not have permission to view products. Contact your system administrator."
      />
    );
  }

  const params = parseProductListParams(await searchParams);
  // Ангиллын нэр жагсаалтын хариунд ирдэггүй (зөвхөн slug) тул тусад нь авна.
  const [{ rows, count, variantCounts, error }, categories] = await Promise.all([
    loadProductList(params),
    loadCategoryOptions(),
  ]);
  const categoryNames = Object.fromEntries(
    categories.options.map((option) => [option.id, option.label]),
  );

  return (
    <>
      <PageHeader
        title="Products"
        description="The store catalog — products with their options and variants."
        actions={
          canCreate ? (
            <ButtonLink href="/products/new" size="sm">
              <Plus className="size-4" aria-hidden />
              New product
            </ButtonLink>
          ) : null
        }
      />

      <ProductsTable
        rows={rows}
        count={count}
        variantCounts={variantCounts}
        categoryNames={categoryNames}
        params={params}
        error={error}
        canCreate={canCreate}
        canUpdate={canUpdate}
        canDelete={canDelete}
      />
    </>
  );
}
