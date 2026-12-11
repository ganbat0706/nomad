import { z } from "zod";

import {
  PRODUCT_LOCALES,
  type Product,
  type ProductLocale,
  type ProductPayload,
} from "./types";

/** Backend-ийн `checkSlug`-тай яг ижил дүрэм. */
const SLUG_PATTERN = /^[a-z0-9-]+$/;
const HEX_PATTERN = /^#[0-9a-fA-F]{6}$/;

const priceField = (label: string) =>
  z
    .number({ error: `${label} тоогоор оруулна уу` })
    .int(`${label} бүхэл тоо байна`)
    .min(0, `${label} сөрөг байж болохгүй`)
    .max(999_999_999, `${label} хэт их байна`);

const translationSchema = z.object({
  locale: z.enum(PRODUCT_LOCALES),
  name: z.string().trim().max(300, "Нэр 300 тэмдэгтээс урт байж болохгүй"),
  description: z.string().max(10_000, "Тайлбар хэт урт байна"),
  careInfo: z.string().max(10_000, "Арчилгааны заавар хэт урт байна"),
});

const imageSchema = z.object({
  id: z.string(),
  variantId: z.string().nullable(),
  url: z.string().trim().min(1, "Зургийн хаягийг оруулна уу"),
  alt: z.string().trim().max(300, "Тайлбар 300 тэмдэгтээс урт байж болохгүй"),
});

const optionValueSchema = z.object({
  id: z.string(),
  value: z.string().trim().min(1, "Утгыг бөглөнө үү"),
  hex: z
    .string()
    .trim()
    .refine((value) => value === "" || HEX_PATTERN.test(value), "Өнгийг #RRGGBB хэлбэрээр бичнэ үү"),
});

const optionSchema = z.object({
  id: z.string(),
  name: z.string().trim().min(1, "Сонголтын нэрийг бөглөнө үү"),
  values: z.array(optionValueSchema).min(1, "Дор хаяж нэг утга нэмнэ үү"),
});

export const productFormSchema = z
  .object({
    slug: z
      .string()
      .trim()
      .min(1, "Slug-ийг заавал бөглөнө үү")
      .max(160, "Slug 160 тэмдэгтээс урт байж болохгүй")
      .regex(SLUG_PATTERN, "Slug нь зөвхөн латин жижиг үсэг, тоо, зураас (-) агуулна"),
    categoryId: z.string(),
    brand: z.string().trim().max(120, "Брэнд 120 тэмдэгтээс урт байж болохгүй"),
    status: z.enum(["draft", "active", "archived"]),
    basePrice: priceField("Эхлэх үнийг"),
    compareAtPrice: priceField("Хуучин үнийг"),
    isFeatured: z.boolean(),
    translations: z.array(translationSchema),
    images: z.array(imageSchema),
    options: z.array(optionSchema),
  })
  .superRefine((values, ctx) => {
    // Backend дор хаяж нэг хэлний нэрийг шаарддаг.
    if (!values.translations.some((item) => item.name.trim() !== "")) {
      ctx.addIssue({
        code: "custom",
        path: ["translations", 0, "name"],
        message: "Барааны нэрийг дор хаяж нэг хэлээр бөглөнө үү",
      });
    }
    const names = new Set<string>();
    values.options.forEach((option, index) => {
      const key = option.name.trim().toLowerCase();
      if (key && names.has(key)) {
        ctx.addIssue({
          code: "custom",
          path: ["options", index, "name"],
          message: "Ижил нэртэй сонголт давхардсан байна",
        });
      }
      names.add(key);
    });
  });

export type ProductFormValues = z.infer<typeof productFormSchema>;

/** Хоосон форм — шинэ бараа. */
export function emptyProductValues(): ProductFormValues {
  return {
    slug: "",
    categoryId: "",
    brand: "",
    status: "draft",
    basePrice: 0,
    compareAtPrice: 0,
    isFeatured: false,
    translations: PRODUCT_LOCALES.map((locale) => ({
      locale,
      name: "",
      description: "",
      careInfo: "",
    })),
    images: [],
    options: [],
  };
}

/** Байгаа барааг формын утга болгоно. Орчуулга үргэлж mn, en хоёр мөртэй. */
export function productToFormValues(product: Product): ProductFormValues {
  const translations = PRODUCT_LOCALES.map((locale) => {
    const found = product.translations?.find((item) => item.locale === locale);
    return {
      locale: locale as ProductLocale,
      name: found?.name ?? "",
      description: found?.description ?? "",
      careInfo: found?.careInfo ?? "",
    };
  });

  return {
    slug: product.slug,
    categoryId: product.categoryId ?? "",
    brand: product.brand ?? "",
    status: product.status,
    basePrice: product.basePrice ?? 0,
    compareAtPrice: product.compareAtPrice ?? 0,
    isFeatured: product.isFeatured ?? false,
    translations,
    images: (product.images ?? []).map((image) => ({
      id: image.id,
      variantId: image.variantId ?? null,
      url: image.url,
      alt: image.alt ?? "",
    })),
    options: (product.options ?? []).map((option) => ({
      id: option.id,
      name: option.name,
      values: (option.values ?? []).map((value) => ({
        id: value.id,
        value: value.value,
        hex: value.hex ?? "",
      })),
    })),
  };
}

/**
 * ⚠️ `PUT /core/product/:id` нь БҮТЭН объектыг хүлээн авдаг: энэ body-д
 * ороогүй орчуулга, зураг, сонголт backend дээр УСТГАГДАНА. Тиймээс форм
 * үргэлж бүх мөрийг (өөрчлөгдөөгүйг нь ч) дамжуулна. Нэр нь хоосон
 * орчуулгыг зориудаар хасна — тэр хэлийг устгана гэсэн үг.
 */
export function toProductPayload(values: ProductFormValues): ProductPayload {
  return {
    slug: values.slug.trim().toLowerCase(),
    categoryId: values.categoryId.trim() === "" ? null : values.categoryId,
    brand: values.brand.trim(),
    status: values.status,
    basePrice: values.basePrice,
    compareAtPrice: values.compareAtPrice,
    isFeatured: values.isFeatured,
    translations: values.translations
      .filter((item) => item.name.trim() !== "")
      .map((item) => ({
        locale: item.locale,
        name: item.name.trim(),
        description: item.description.trim(),
        careInfo: item.careInfo.trim(),
      })),
    images: values.images.map((image, index) => ({
      id: image.id,
      variantId: image.variantId,
      url: image.url.trim(),
      alt: image.alt.trim(),
      sortOrder: index + 1,
    })),
    options: values.options.map((option, optionIndex) => ({
      id: option.id,
      name: option.name.trim(),
      sortOrder: optionIndex + 1,
      values: option.values.map((value, valueIndex) => ({
        id: value.id,
        value: value.value.trim(),
        hex: value.hex.trim(),
        sortOrder: valueIndex + 1,
      })),
    })),
  };
}
