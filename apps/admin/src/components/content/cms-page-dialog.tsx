"use client";

import { useEffect, useId, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, type UseFormRegister } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import {
  CMS_LOCALES,
  translationOf,
  type CmsLocale,
  type CmsPage,
} from "@/app/(dashboard)/content/_lib/content";
import { FormField } from "@/components/form-field";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input, Textarea } from "@/components/ui/input";
import { apiCreate, apiUpdate, errorMessage } from "@/lib/api";
import { cn } from "@/lib/cn";

const localeSchema = z.object({
  title: z.string().trim(),
  body: z.string(),
  metaDescription: z.string().trim(),
});

const schema = z.object({
  slug: z
    .string()
    .trim()
    .min(1, "The slug is required")
    .regex(/^[a-z0-9-]+$/, "The slug may only contain lowercase letters, numbers and hyphens"),
  isPublished: z.boolean(),
  sortOrder: z
    .number({ message: "Enter the sort order as a number" })
    .int("The sort order must be a whole number")
    .min(0, "The sort order cannot be negative"),
  mn: localeSchema.extend({ title: z.string().trim().min(1, "The Mongolian title is required") }),
  en: localeSchema,
});

type PageValues = z.infer<typeof schema>;

const EMPTY_LOCALE = { title: "", body: "", metaDescription: "" };
const EMPTY: PageValues = {
  slug: "",
  isPublished: false,
  sortOrder: 0,
  mn: EMPTY_LOCALE,
  en: EMPTY_LOCALE,
};

function valuesOf(page: CmsPage | null): PageValues {
  if (!page) return EMPTY;
  const pick = (locale: CmsLocale) => {
    const translation = translationOf(page, locale);
    if (!translation) return EMPTY_LOCALE;
    return {
      title: translation.title,
      body: translation.body,
      metaDescription: translation.metaDescription,
    };
  };
  return {
    slug: page.slug,
    isPublished: page.isPublished,
    sortOrder: page.sortOrder,
    mn: pick("mn"),
    en: pick("en"),
  };
}

/**
 * Add page/засах цонх. PUT нь бүтэн объект тул ороогүй орчуулга
 * устдаг — иймд хоёр хэлийг хоёуланг нь үргэлж илгээнэ (англи гарчиг
 * хоосон бол тэр хэлийг огт илгээхгүй).
 */
export function CmsPageDialog({
  open,
  page,
  onClose,
  onSaved,
}: {
  open: boolean;
  page: CmsPage | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const formId = useId();
  const [locale, setLocale] = useState<CmsLocale>("mn");
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<PageValues>({ resolver: zodResolver(schema), defaultValues: EMPTY });

  useEffect(() => {
    if (open) {
      reset(valuesOf(page));
      setLocale("mn");
    }
  }, [open, page, reset]);

  async function onSubmit(values: PageValues) {
    const translations = [{ locale: "mn", ...values.mn }];
    if (values.en.title) translations.push({ locale: "en", ...values.en });

    const body = {
      slug: values.slug,
      isPublished: values.isPublished,
      sortOrder: values.sortOrder,
      translations,
    };
    try {
      const response = page
        ? await apiUpdate<CmsPage>("cms/page", page.id, body)
        : await apiCreate<CmsPage>("cms/page", body);
      toast.success(response.responseMsg);
      onSaved();
    } catch (caught) {
      toast.error(errorMessage(caught));
    }
  }

  const localeErrors = errors[locale];

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={page ? "Edit page" : "Add page"}
      description="Write the body as plain text or markdown."
      className="max-w-3xl"
      footer={
        <>
          <Button variant="secondary" type="button" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" form={formId} loading={isSubmitting}>
            Save
          </Button>
        </>
      }
    >
      <form id={formId} onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            label="Slug"
            htmlFor="slug"
            error={errors.slug?.message}
            hint="Appears in the URL: /pages/about"
            required
          >
            <Input id="slug" invalid={Boolean(errors.slug)} {...register("slug")} />
          </FormField>

          <FormField label="Sort order" htmlFor="pageSortOrder" error={errors.sortOrder?.message}>
            <Input
              id="pageSortOrder"
              type="number"
              min={0}
              invalid={Boolean(errors.sortOrder)}
              {...register("sortOrder", { valueAsNumber: true })}
            />
          </FormField>
        </div>

        <label className="flex items-center gap-2 text-sm text-ink">
          <input
            type="checkbox"
            className="size-4 accent-[var(--color-ink)]"
            {...register("isPublished")}
          />
          Published (visible in the store)
        </label>

        <div className="flex gap-1 border-b border-line" role="tablist" aria-label="Content language">
          {CMS_LOCALES.map((item) => (
            <button
              key={item.value}
              type="button"
              role="tab"
              aria-selected={locale === item.value}
              onClick={() => setLocale(item.value)}
              className={cn(
                "-mb-px border-b-2 px-3 py-2 text-sm font-medium",
                locale === item.value
                  ? "border-ink text-ink"
                  : "border-transparent text-muted hover:text-ink",
              )}
            >
              {item.label}
              {item.value === "mn" ? <span className="ml-0.5 text-accent">*</span> : null}
            </button>
          ))}
        </div>

        <LocaleFields
          key={locale}
          locale={locale}
          register={register}
          titleError={localeErrors?.title?.message}
        />

        {locale === "en" ? (
          <p className="text-xs text-muted">
            If the English title is empty, the English version is not saved.
          </p>
        ) : null}
      </form>
    </Dialog>
  );
}

function LocaleFields({
  locale,
  register,
  titleError,
}: {
  locale: CmsLocale;
  register: UseFormRegister<PageValues>;
  titleError?: string;
}) {
  return (
    <div className="space-y-4">
      <FormField
        label="Title"
        htmlFor={`${locale}-title`}
        error={titleError}
        required={locale === "mn"}
      >
        <Input
          id={`${locale}-title`}
          invalid={Boolean(titleError)}
          {...register(`${locale}.title`)}
        />
      </FormField>

      <FormField label="Content" htmlFor={`${locale}-body`}>
        <Textarea id={`${locale}-body`} className="min-h-56" {...register(`${locale}.body`)} />
      </FormField>

      <FormField
        label="Search description"
        htmlFor={`${locale}-meta`}
        hint="Short description shown in search results"
      >
        <Input id={`${locale}-meta`} {...register(`${locale}.metaDescription`)} />
      </FormField>
    </div>
  );
}
