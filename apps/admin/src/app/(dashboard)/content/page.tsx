import { ContentView } from "@/components/content/content-view";
import { requireSession } from "@/lib/auth";

export const metadata = { title: "Content · REDLINE Admin" };

/**
 * Content — дэлгүүрийн баннер ба статик хуудсууд. Title ба табыг
 * `ContentView` нэгтгэнэ.
 * Permissions: `banner.list|create|update|delete`, `cmsPage.list|create|update|delete`.
 */
export default async function ContentPage() {
  const session = await requireSession();

  return <ContentView permissions={session.permissions} />;
}
