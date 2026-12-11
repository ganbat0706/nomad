import type { Category, CategoryTranslation } from "./types";

/** Тухайн хэлний орчуулгыг олох. */
export function translationOf(
  category: Category | null | undefined,
  locale: "mn" | "en",
): CategoryTranslation | undefined {
  return category?.translations?.find((item) => item.locale === locale);
}

/** Жагсаалтад үзүүлэх нэр: монгол → англи → slug. */
export function categoryName(category: Category | null | undefined): string {
  if (!category) return "—";
  const mn = translationOf(category, "mn")?.name?.trim();
  if (mn) return mn;
  const en = translationOf(category, "en")?.name?.trim();
  if (en) return en;
  return category.slug;
}

/**
 * Эцэг ангиллын нэр. `parent` preload-д орчуулга дагалддаггүй тул эхлээд
 * бүрэн жагсаалтаас хайж, олдохгүй бол preload-ын slug-ийг харуулна.
 */
export function parentNameOf(category: Category, all: Category[]): string {
  if (!category.parentId) return "—";
  const found = all.find((item) => item.id === category.parentId);
  if (found) return categoryName(found);
  return category.parent?.slug ?? "—";
}

/**
 * Тухайн ангилал болон түүний бүх үр садны id. Эцэг сонгохдоо эдгээрийг
 * хасна — backend ч мөн давталт үүсгэхийг зөвшөөрдөггүй.
 */
export function descendantIds(categoryId: string, all: Category[]): Set<string> {
  const blocked = new Set<string>([categoryId]);
  let grew = true;
  while (grew) {
    grew = false;
    for (const item of all) {
      if (item.parentId && blocked.has(item.parentId) && !blocked.has(item.id)) {
        blocked.add(item.id);
        grew = true;
      }
    }
  }
  return blocked;
}
