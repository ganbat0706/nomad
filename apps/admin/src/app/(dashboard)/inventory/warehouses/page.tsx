import { PermissionDenied } from "@/components/permission-denied";
import { WarehouseView } from "@/components/inventory/warehouse-view";
import { requireSession } from "@/lib/auth";
import { hasPermission } from "@/lib/permissions";

export const metadata = { title: "Warehouses" };

/** Агуулахын CRUD. Эрх: warehouse.list|create|update|delete. */
export default async function WarehousesPage() {
  const { permissions } = await requireSession();

  if (!hasPermission(permissions, "warehouse.list")) {
    return (
      <PermissionDenied
        title="Warehouses"
        description="You do not have permission to view warehouses. Contact your system administrator."
      />
    );
  }

  return (
    <WarehouseView
      canCreate={hasPermission(permissions, "warehouse.create")}
      canUpdate={hasPermission(permissions, "warehouse.update")}
      canDelete={hasPermission(permissions, "warehouse.delete")}
    />
  );
}
