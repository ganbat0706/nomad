import { CouponView } from "@/components/coupons/coupon-view";
import { PermissionDenied } from "@/components/permission-denied";
import { requireSession } from "@/lib/auth";
import { hasPermission } from "@/lib/permissions";

export const metadata = { title: "Discount" };

/** Хөнгөлөлтийн кодууд. Эрх: coupon.list|create|update|delete. */
export default async function CouponsPage() {
  const { permissions } = await requireSession();

  if (!hasPermission(permissions, "coupon.list")) {
    return (
      <PermissionDenied
        title="Coupons"
        description="You do not have permission to view coupons. Contact your system administrator."
      />
    );
  }

  return (
    <CouponView
      canCreate={hasPermission(permissions, "coupon.create")}
      canUpdate={hasPermission(permissions, "coupon.update")}
      canDelete={hasPermission(permissions, "coupon.delete")}
    />
  );
}
