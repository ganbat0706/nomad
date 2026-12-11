import { CategoriesView } from "@/components/categories/categories-view";
import { PermissionDenied } from "@/components/permission-denied";
import { requireSession } from "@/lib/auth";
import { hasPermission } from "@/lib/permissions";

/** Ангиллын жагсаалт нэвтэрсэн хэрэглэгчийн эрхээс хамаардаг тул кэшлэхгүй. */
export const dynamic = "force-dynamic";

/**
 * Ангиллын хуудас. Эрхийг сервер талд шалгаад товчнуудын харагдах эсэхийг
 * клиент компонентод дамжуулна — жинхэнэ шалгалтыг backend хийнэ.
 */
export default async function CategoriesPage() {
  const session = await requireSession();

  if (!hasPermission(session.permissions, "category.list")) {
    return (
      <PermissionDenied
        title="Categories"
        description="You do not have permission to view categories. Contact your system administrator."
      />
    );
  }

  return (
    <CategoriesView
      canCreate={hasPermission(session.permissions, "category.create")}
      canUpdate={hasPermission(session.permissions, "category.update")}
      canDelete={hasPermission(session.permissions, "category.delete")}
    />
  );
}
