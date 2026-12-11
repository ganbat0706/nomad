import { SettingsView } from "@/components/settings/settings-view";
import { requireSession } from "@/lib/auth";

export const metadata = { title: "Settings · REDLINE Admin" };

/**
 * Setting — дэлгүүрийн ерөнхий тохиргоо ба хүргэлтийн аргууд.
 * Title ба табыг `SettingsView` нэгтгэнэ.
 * Permissions: `setting.list|update`, `shippingMethod.list|update`.
 */
export default async function SettingsPage() {
  const session = await requireSession();

  return <SettingsView permissions={session.permissions} />;
}
