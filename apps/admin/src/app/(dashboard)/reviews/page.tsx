import { PermissionDenied } from "@/components/permission-denied";
import { ReviewView } from "@/components/reviews/review-view";
import { requireSession } from "@/lib/auth";
import { hasPermission } from "@/lib/permissions";

export const metadata = { title: "Сэтгэгдэл" };

/** Сэтгэгдлийн хяналт. Эрх: review.list|update|delete (create байхгүй). */
export default async function ReviewsPage() {
  const { permissions } = await requireSession();

  if (!hasPermission(permissions, "review.list")) {
    return (
      <PermissionDenied
        title="Сэтгэгдэл"
        description="Сэтгэгдэл харах эрх танд олгогдоогүй байна. Системийн админд хандана уу."
      />
    );
  }

  return (
    <ReviewView
      canUpdate={hasPermission(permissions, "review.update")}
      canDelete={hasPermission(permissions, "review.delete")}
    />
  );
}
