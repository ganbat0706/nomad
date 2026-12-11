"use client";

import type { UseFormReturn } from "react-hook-form";

import { FormField } from "@/components/form-field";
import { FormSection } from "@/components/products/form-section";
import { Input, Textarea } from "@/components/ui/input";
import type { ProductFormValues } from "@/app/(dashboard)/products/product-schema";
import { LOCALE_LABELS, PRODUCT_LOCALES } from "@/app/(dashboard)/products/types";

/**
 * Орчуулга — backend зөвхөн mn, en хоёр хэлийг хүлээн авна. Нэр нь хоосон
 * хэлийг хадгалахдаа огт илгээхгүй (= тухайн хэлний орчуулга устана).
 */
export function ProductTranslationsSection({
  form,
}: {
  form: UseFormReturn<ProductFormValues>;
}) {
  const {
    register,
    formState: { errors },
  } = form;

  return (
    <FormSection
      title="Орчуулга"
      description="Дор хаяж нэг хэлээр нэр бөглөнө. Нэр нь хоосон хэл хадгалагдахгүй."
    >
      <div className="grid gap-5 lg:grid-cols-2">
        {PRODUCT_LOCALES.map((locale, index) => (
          <div key={locale} className="space-y-3 rounded-md border border-line p-4">
            <p className="t-label">{LOCALE_LABELS[locale]}</p>

            <FormField
              label="Нэр"
              htmlFor={`name-${locale}`}
              error={errors.translations?.[index]?.name?.message}
            >
              <Input
                id={`name-${locale}`}
                autoComplete="off"
                invalid={Boolean(errors.translations?.[index]?.name)}
                {...register(`translations.${index}.name`)}
              />
            </FormField>

            <FormField
              label="Дэлгэрэнгүй тайлбар"
              htmlFor={`description-${locale}`}
              error={errors.translations?.[index]?.description?.message}
            >
              <Textarea
                id={`description-${locale}`}
                rows={4}
                invalid={Boolean(errors.translations?.[index]?.description)}
                {...register(`translations.${index}.description`)}
              />
            </FormField>

            <FormField
              label="Арчилгааны заавар"
              htmlFor={`careInfo-${locale}`}
              error={errors.translations?.[index]?.careInfo?.message}
              hint="Угаалга, арчилгааны товч заавар."
            >
              <Textarea
                id={`careInfo-${locale}`}
                rows={3}
                invalid={Boolean(errors.translations?.[index]?.careInfo)}
                {...register(`translations.${index}.careInfo`)}
              />
            </FormField>
          </div>
        ))}
      </div>
    </FormSection>
  );
}
