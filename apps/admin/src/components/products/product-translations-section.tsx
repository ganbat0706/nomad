"use client";

import type { UseFormReturn } from "react-hook-form";

import { FormField } from "@/components/form-field";
import { FormSection } from "@/components/products/form-section";
import { Input, Textarea } from "@/components/ui/input";
import type { ProductFormValues } from "@/app/(dashboard)/products/product-schema";
import { LOCALE_LABELS, PRODUCT_LOCALES } from "@/app/(dashboard)/products/types";

/**
 * Translations — backend зөвхөн mn, en хоёр хэлийг хүлээн авна. Name нь хоосон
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
      title="Translations"
      description="Fill in the name in at least one language. Languages left empty are not saved."
    >
      <div className="grid gap-5 lg:grid-cols-2">
        {PRODUCT_LOCALES.map((locale, index) => (
          <div key={locale} className="space-y-3 rounded-md border border-line p-4">
            <p className="t-label">{LOCALE_LABELS[locale]}</p>

            <FormField
              label="Name"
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
              label="Description"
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
              label="Care instructions"
              htmlFor={`careInfo-${locale}`}
              error={errors.translations?.[index]?.careInfo?.message}
              hint="Short washing and care instructions."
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
