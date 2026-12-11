import { PermissionDenied } from "@/components/permission-denied";
import { ReviewView } from "@/components/reviews/review-view";
import { requireSession } from "@/lib/auth";
import { hasPermission } from "@/lib/permissions";

export const metadata = { title: "Review" };

/** Сэтгэгдлийн хяналт. Эрх: review.list|update|delete (create байхгүй). */
export default async function ReviewsPage() {
  const { permissions } = await requireSession();

  if (!hasPermission(permissions, "review.list")) {
    return (
      <PermissionDenied
        title="Reviews"
        description="You do not have permission to view reviews. Contact your system administrator."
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
