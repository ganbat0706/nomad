import { StaffView } from "@/components/staff/staff-view";
import { requireSession } from "@/lib/auth";

export const metadata = { title: "Staff · REDLINE Admin" };

/**
 * Staff — ажилтны бүртгэл ба дүр/эрхийн удирдлага. Title ба табыг
 * `StaffView` нэгтгэж харуулна (табын дагуу тайлбар солигддоггүй).
 * Permissions: `user.list|create|update|delete`, `role.list|update|delete`.
 */
export default async function StaffPage() {
  const session = await requireSession();

  return <StaffView permissions={session.permissions} currentUserId={session.user.id} />;
}
