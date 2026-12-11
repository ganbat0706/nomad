import { SettingsView } from "@/components/settings/settings-view";
import { requireSession } from "@/lib/auth";

export const metadata = { title: "Тохиргоо · NOMAD админ" };

/**
 * Тохиргоо — дэлгүүрийн ерөнхий тохиргоо ба хүргэлтийн аргууд.
 * Гарчиг ба табыг `SettingsView` нэгтгэнэ.
 * Эрх: `setting.list|update`, `shippingMethod.list|update`.
 */
export default async function SettingsPage() {
  const session = await requireSession();

  return <SettingsView permissions={session.permissions} />;
}
