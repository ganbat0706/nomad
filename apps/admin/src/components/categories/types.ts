/** back-core: `CoreCategoryTranslation` — ангиллын нэг хэл дээрх текст. */
export type CategoryTranslation = {
  id: string;
  categoryId: string;
  locale: string;
  name: string;
  description: string;
};

/**
 * back-core: `CoreCategory`. Жагсаалтын endpoint `translations` ба `parent`-ийг
 * preload хийж буцаана (`parent`-ийн орчуулга дагалдахгүй).
 */
export type Category = {
  id: string;
  slug: string;
  parentId: string | null;
  sortOrder: number;
  isHidden: boolean;
  imageUrl: string;
  parent?: Category | null;
  translations?: CategoryTranslation[];
  createdAt: string;
  updatedAt: string;
};

/** POST /core/category ба PUT /core/category/:id -ийн body. */
export type CategoryInput = {
  slug: string;
  parentId: string | null;
  sortOrder: number;
  isHidden: boolean;
  imageUrl: string;
  translations: { locale: "mn" | "en"; name: string; description: string }[];
};
