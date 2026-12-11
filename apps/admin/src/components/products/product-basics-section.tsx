"use client";

import type { UseFormReturn } from "react-hook-form";

import { FormField } from "@/components/form-field";
import { FormSection } from "@/components/products/form-section";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import type { ProductFormValues } from "@/app/(dashboard)/products/product-schema";
import { PRODUCT_STATUS_OPTIONS, type CategoryOption } from "@/app/(dashboard)/products/types";

/** Үндсэн мэдээлэл — slug, ангилал, статус, үнэ. */
export function ProductBasicsSection({
  form,
  categories,
  categoryError,
}: {
  form: UseFormReturn<ProductFormValues>;
  categories: CategoryOption[];
  categoryError: string | null;
}) {
  const {
    register,
    formState: { errors },
  } = form;

  return (
    <FormSection
      title="Үндсэн мэдээлэл"
      description="Slug нь дэлгүүрийн хаяганд ашиглагдана — үүсгэсний дараа солихдоо болгоомжтой."
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField
          label="Slug"
          htmlFor="slug"
          required
          error={errors.slug?.message}
          hint="Жишээ: nomad-heavyweight-hoodie"
        >
          <Input
            id="slug"
            autoComplete="off"
            spellCheck={false}
            placeholder="nomad-heavyweight-hoodie"
            invalid={Boolean(errors.slug)}
            {...register("slug")}
          />
        </FormField>

        <FormField
          label="Ангилал"
          htmlFor="categoryId"
          error={errors.categoryId?.message ?? categoryError ?? undefined}
        >
          <Select
            id="categoryId"
            invalid={Boolean(errors.categoryId)}
            {...register("categoryId")}
          >
            <option value="">— Сонгоогүй —</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.label}
              </option>
            ))}
          </Select>
        </FormField>

        <FormField label="Статус" htmlFor="status" required error={errors.status?.message}>
          <Select id="status" invalid={Boolean(errors.status)} {...register("status")}>
            {PRODUCT_STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </FormField>

        <FormField label="Брэнд" htmlFor="brand" error={errors.brand?.message}>
          <Input id="brand" autoComplete="off" invalid={Boolean(errors.brand)} {...register("brand")} />
        </FormField>

        <FormField
          label="Эхлэх үнэ (₮)"
          htmlFor="basePrice"
          required
          error={errors.basePrice?.message}
          hint="Жагсаалтад харагдах 'эхлэх' үнэ. Бодит үнэ хувилбар бүр дээр байна."
        >
          <Input
            id="basePrice"
            type="number"
            min={0}
            step={1}
            inputMode="numeric"
            invalid={Boolean(errors.basePrice)}
            {...register("basePrice", { valueAsNumber: true })}
          />
        </FormField>

        <FormField
          label="Хуучин үнэ (₮)"
          htmlFor="compareAtPrice"
          error={errors.compareAtPrice?.message}
          hint="Хямдралыг харуулахад ашиглана. 0 = хоосон."
        >
          <Input
            id="compareAtPrice"
            type="number"
            min={0}
            step={1}
            inputMode="numeric"
            invalid={Boolean(errors.compareAtPrice)}
            {...register("compareAtPrice", { valueAsNumber: true })}
          />
        </FormField>
      </div>

      <label className="mt-4 flex w-fit items-center gap-2 text-sm text-ink">
        <input
          id="isFeatured"
          type="checkbox"
          className="size-4 rounded border-line-strong accent-ink"
          {...register("isFeatured")}
        />
        Онцлох бараа (нүүр хуудсанд харуулна)
      </label>
    </FormSection>
  );
}
