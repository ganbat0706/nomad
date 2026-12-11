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
    .number({ error: `Enter ${label} as a number` })
    .int(`${label} must be a whole number`)
    .min(0, `${label} cannot be negative`)
    .max(999_999_999, `${label} is too large`);

const translationSchema = z.object({
  locale: z.enum(PRODUCT_LOCALES),
  name: z.string().trim().max(300, "Name cannot be longer than 300 characters"),
  description: z.string().max(10_000, "The description is too long"),
  careInfo: z.string().max(10_000, "Care instructions are too long"),
});

const imageSchema = z.object({
  id: z.string(),
  variantId: z.string().nullable(),
  url: z.string().trim().min(1, "Enter the image URL"),
  alt: z.string().trim().max(300, "The description cannot be longer than 300 characters"),
});

const optionValueSchema = z.object({
  id: z.string(),
  value: z.string().trim().min(1, "Enter a value"),
  hex: z
    .string()
    .trim()
    .refine((value) => value === "" || HEX_PATTERN.test(value), "Enter the colour as #RRGGBB"),
});

const optionSchema = z.object({
  id: z.string(),
  name: z.string().trim().min(1, "Enter an option name"),
  values: z.array(optionValueSchema).min(1, "Add at least one value"),
});

export const productFormSchema = z
  .object({
    slug: z
      .string()
      .trim()
      .min(1, "Slug is required")
      .max(160, "Slug cannot be longer than 160 characters")
      .regex(SLUG_PATTERN, "Slug may only contain lowercase letters, numbers and hyphens"),
    categoryId: z.string(),
    brand: z.string().trim().max(120, "Brand cannot be longer than 120 characters"),
    status: z.enum(["draft", "active", "archived"]),
    basePrice: priceField("Starting price"),
    compareAtPrice: priceField("Compare-at price"),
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
        message: "Enter the product name in at least one language",
      });
    }
    const names = new Set<string>();
    values.options.forEach((option, index) => {
      const key = option.name.trim().toLowerCase();
      if (key && names.has(key)) {
        ctx.addIssue({
          code: "custom",
          path: ["options", index, "name"],
          message: "Two options share the same name",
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

/** Байгаа барааг формын утга болгоно. Translations үргэлж mn, en хоёр мөртэй. */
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
 * ороогүй орчуулга, зураг, сонголт backend дээр УСТГАГДАНА. Yesээс форм
 * үргэлж бүх мөрийг (өөрчлөгдөөгүйг нь ч) дамжуулна. Name нь хоосон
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
