import { DashboardShell } from "@/components/layout/dashboard-shell";
import { requireSession } from "@/lib/auth";

/** Бүх админ хуудсыг хамгаална — нэвтрээгүй бол /login руу шилжинэ. */
export default async function DashboardLayout({ children }: LayoutProps<"/">) {
  const session = await requireSession();

  return (
    <DashboardShell user={session.user} permissions={session.permissions}>
      {children}
    </DashboardShell>
  );
}
