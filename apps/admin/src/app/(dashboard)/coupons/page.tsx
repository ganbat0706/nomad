import { CouponView } from "@/components/coupons/coupon-view";
import { PermissionDenied } from "@/components/permission-denied";
import { requireSession } from "@/lib/auth";
import { hasPermission } from "@/lib/permissions";

export const metadata = { title: "Хөнгөлөлт" };

/** Хөнгөлөлтийн кодууд. Эрх: coupon.list|create|update|delete. */
export default async function CouponsPage() {
  const { permissions } = await requireSession();

  if (!hasPermission(permissions, "coupon.list")) {
    return (
      <PermissionDenied
        title="Хөнгөлөлт"
        description="Хөнгөлөлтийн кодууд харах эрх танд олгогдоогүй байна. Системийн админд хандана уу."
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
