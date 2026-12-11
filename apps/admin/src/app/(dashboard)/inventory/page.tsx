import { PermissionDenied } from "@/components/permission-denied";
import { InventoryView } from "@/components/inventory/inventory-view";
import { requireSession } from "@/lib/auth";
import { hasPermission } from "@/lib/permissions";

export const metadata = { title: "Агуулах" };

/** Үлдэгдлийн хуудас. Эрх: inventory.list (тохируулга: inventory.update). */
export default async function InventoryPage() {
  const { permissions } = await requireSession();

  if (!hasPermission(permissions, "inventory.list")) {
    return (
      <PermissionDenied
        title="Агуулах"
        description="Агуулахын үлдэгдэл харах эрх танд олгогдоогүй байна. Системийн админд хандана уу."
      />
    );
  }

  return (
    <InventoryView
      canAdjust={hasPermission(permissions, "inventory.update")}
      canViewWarehouses={hasPermission(permissions, "warehouse.list")}
    />
  );
}
