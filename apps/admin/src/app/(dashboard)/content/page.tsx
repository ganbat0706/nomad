import { ContentView } from "@/components/content/content-view";
import { requireSession } from "@/lib/auth";

export const metadata = { title: "Контент · NOMAD админ" };

/**
 * Контент — дэлгүүрийн баннер ба статик хуудсууд. Гарчиг ба табыг
 * `ContentView` нэгтгэнэ.
 * Эрх: `banner.list|create|update|delete`, `cmsPage.list|create|update|delete`.
 */
export default async function ContentPage() {
  const session = await requireSession();

  return <ContentView permissions={session.permissions} />;
}
