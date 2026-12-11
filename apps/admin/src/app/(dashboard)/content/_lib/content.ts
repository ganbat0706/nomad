/**
 * Контентын домэйн. Талбарууд backend-ийн `models.CoreBanner`,
 * `models.CoreCmsPage`, `models.CoreCmsPageTranslation`-тай яг ижил
 * (camelCase). Баннер нь `isHidden`-оор нуугддаг, устгалт нь зөөлөн.
 */

export type Banner = {
  id: string;
  placement: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  linkUrl: string;
  sortOrder: number;
  isHidden: boolean;
  startsAt: string | null;
  endsAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type CmsLocale = "mn" | "en";

export type CmsPageTranslation = {
  id: string;
  pageId: string;
  locale: string;
  title: string;
  body: string;
  metaDescription: string;
};

export type CmsPage = {
  id: string;
  slug: string;
  isPublished: boolean;
  sortOrder: number;
  translations?: CmsPageTranslation[];
  createdAt: string;
  updatedAt: string;
};

/** Backend дээр `placement` нь чөлөөт мөр — дэлгүүрийн танидаг утгууд нь эдгээр. */
export const BANNER_PLACEMENTS = [
  { value: "home_hero", label: "Нүүр — үндсэн" },
  { value: "home_strip", label: "Нүүр — туузан" },
  { value: "category_top", label: "Ангиллын дээд" },
] as const;

export function bannerPlacementLabel(placement: string): string {
  return BANNER_PLACEMENTS.find((item) => item.value === placement)?.label ?? placement;
}

/** Хугацаа нь өнгөрсөн баннерыг жагсаалт дээр тэмдэглэнэ. */
export function isBannerExpired(banner: Banner, now: number = Date.now()): boolean {
  if (!banner.endsAt) return false;
  const ends = new Date(banner.endsAt).getTime();
  return !Number.isNaN(ends) && ends < now;
}

/** Эхлэх хугацаа нь ирээдүйд байгаа баннер хараахан гараагүй гэсэн үг. */
export function isBannerPending(banner: Banner, now: number = Date.now()): boolean {
  if (!banner.startsAt) return false;
  const starts = new Date(banner.startsAt).getTime();
  return !Number.isNaN(starts) && starts > now;
}

export const CMS_LOCALES: { value: CmsLocale; label: string }[] = [
  { value: "mn", label: "Монгол" },
  { value: "en", label: "Англи" },
];

export function translationOf(
  page: Pick<CmsPage, "translations">,
  locale: CmsLocale,
): CmsPageTranslation | undefined {
  return page.translations?.find((item) => item.locale === locale);
}

/**
 * `datetime-local` талбарын утгыг backend-ийн RFC3339 болгоно. Хоосон бол
 * null — backend дээр "хугацаагүй" гэсэн утгатай.
 */
export function toApiDateTime(value: string): string | null {
  if (!value.trim()) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

/** ISO огноог `datetime-local` талбарт тохирох "YYYY-MM-DDTHH:mm" болгоно. */
export function toInputDateTime(value: string | null | undefined): string {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}` +
    `T${pad(date.getHours())}:${pad(date.getMinutes())}`
  );
}
