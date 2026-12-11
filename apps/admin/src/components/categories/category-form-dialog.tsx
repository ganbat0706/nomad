"use client";

import { useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { FormField } from "@/components/form-field";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input, Textarea } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { apiCreate, apiUpdate, errorMessage } from "@/lib/api";

import { categoryName, descendantIds, translationOf } from "./category-utils";
import type { Category, CategoryInput } from "./types";

const FORM_ID = "category-form";

const schema = z.object({
  slug: z
    .string()
    .trim()
    .min(1, "Enter a slug")
    .max(160, "Slug is too long")
    .regex(/^[a-z0-9-]+$/, "Slug may only contain lowercase letters, numbers and hyphens"),
  parentId: z.string(),
  sortOrder: z
    .string()
    .trim()
    .regex(/^\d+$/, "The sort order must be a whole number of 0 or more"),
  isHidden: z.boolean(),
  imageUrl: z
    .string()
    .trim()
    .refine(
      (value) => value === "" || /^(https?:\/\/|\/)/.test(value),
      "The image URL must start with http(s):// or /",
    ),
  nameMn: z.string().trim().min(1, "Enter the Mongolian name").max(200, "Name is too long"),
  descriptionMn: z.string().trim(),
  nameEn: z.string().trim().max(200, "Name is too long"),
  descriptionEn: z.string().trim(),
});

type CategoryFormValues = z.infer<typeof schema>;

/** Сонгосон ангиллыг (эсвэл хоосон маягтыг) формын утга болгоно. */
function toFormValues(category: Category | null): CategoryFormValues {
  if (!category) {
    return {
      slug: "",
      parentId: "",
      sortOrder: "0",
      isHidden: false,
      imageUrl: "",
      nameMn: "",
      descriptionMn: "",
      nameEn: "",
      descriptionEn: "",
    };
  }
  return {
    slug: category.slug,
    parentId: category.parentId ?? "",
    sortOrder: String(category.sortOrder ?? 0),
    isHidden: Boolean(category.isHidden),
    imageUrl: category.imageUrl ?? "",
    nameMn: translationOf(category, "mn")?.name ?? "",
    descriptionMn: translationOf(category, "mn")?.description ?? "",
    nameEn: translationOf(category, "en")?.name ?? "",
    descriptionEn: translationOf(category, "en")?.description ?? "",
  };
}

/**
 * Category нэмэх/засах модал. mn ба en орчуулгыг нэг дор бөглөнө — нэр нь
 * хоосон хэлийг backend рүү огт илгээхгүй (backend хоосон нэрийг татгалздаг).
 *
 * Эцэг компонент энэ модалыг зөвхөн нээлттэй үед л render хийдэг тул
 * анхны утгуудыг mount дээр нэг удаа бэлдэнэ — effect-ээр reset хийхгүй.
 */
export function CategoryFormDialog({
  category,
  categories,
  onClose,
  onSaved,
}: {
  /** null бол шинээр нэмэх. */
  category: Category | null;
  /** Эцэг сонгох жагсаалт (бүх ангилал). */
  categories: Category[];
  onClose: () => void;
  onSaved: () => void;
}) {
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CategoryFormValues>({
    resolver: zodResolver(schema),
    defaultValues: toFormValues(category),
  });

  // Өөрийгөө болон өөрийн дэд ангиллуудыг эцэг болгож сонгохыг хориглоно.
  const parentOptions = useMemo(() => {
    const blocked = category ? descendantIds(category.id, categories) : new Set<string>();
    return categories
      .filter((item) => !blocked.has(item.id))
      .sort((a, b) => categoryName(a).localeCompare(categoryName(b), "mn"));
  }, [categories, category]);

  async function onSubmit(values: CategoryFormValues) {
    setServerError(null);
    const payload: CategoryInput = {
      slug: values.slug,
      parentId: values.parentId === "" ? null : values.parentId,
      sortOrder: Number(values.sortOrder),
      isHidden: values.isHidden,
      imageUrl: values.imageUrl,
      translations: [
        { locale: "mn" as const, name: values.nameMn, description: values.descriptionMn },
        { locale: "en" as const, name: values.nameEn, description: values.descriptionEn },
      ].filter((item) => item.name !== ""),
    };

    try {
      if (category) {
        await apiUpdate<Category>("category", category.id, payload);
        toast.success("Category updated");
      } else {
        await apiCreate<Category>("category", payload);
        toast.success("Category added");
      }
      onSaved();
    } catch (caught) {
      const message = errorMessage(caught);
      setServerError(message);
      toast.error(message);
    }
  }

  return (
    <Dialog
      open
      onClose={isSubmitting ? () => undefined : onClose}
      title={category ? "Edit category" : "New category"}
      description="The Mongolian name is required, English is optional. Languages left empty are not saved."
      className="max-w-2xl"
      footer={
        <>
          <Button variant="secondary" type="button" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" form={FORM_ID} loading={isSubmitting}>
            Save
          </Button>
        </>
      }
    >
      <form
        id={FORM_ID}
        onSubmit={handleSubmit(onSubmit)}
        className="max-h-[60vh] space-y-4 overflow-y-auto pr-1"
        noValidate
      >
        {serverError ? (
          <p
            role="alert"
            className="rounded-md border border-accent/30 bg-accent-soft px-3 py-2 text-xs text-accent"
          >
            {serverError}
          </p>
        ) : null}

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Slug" htmlFor="slug" error={errors.slug?.message} required>
            <Input
              id="slug"
              autoFocus
              placeholder="women-hoodies"
              invalid={Boolean(errors.slug)}
              {...register("slug")}
            />
          </FormField>

          <FormField label="Parent category" htmlFor="parentId" error={errors.parentId?.message}>
            <Select id="parentId" invalid={Boolean(errors.parentId)} {...register("parentId")}>
              <option value="">No parent (top level)</option>
              {parentOptions.map((item) => (
                <option key={item.id} value={item.id}>
                  {categoryName(item)} ({item.slug})
                </option>
              ))}
            </Select>
          </FormField>

          <FormField
            label="Sort order"
            htmlFor="sortOrder"
            error={errors.sortOrder?.message}
            hint="Lower numbers appear first"
            required
          >
            <Input
              id="sortOrder"
              inputMode="numeric"
              invalid={Boolean(errors.sortOrder)}
              {...register("sortOrder")}
            />
          </FormField>

          <FormField
            label="Image URL"
            htmlFor="imageUrl"
            error={errors.imageUrl?.message}
            hint="Optional"
          >
            <Input
              id="imageUrl"
              placeholder="https://..."
              invalid={Boolean(errors.imageUrl)}
              {...register("imageUrl")}
            />
          </FormField>
        </div>

        <label className="flex items-center gap-2 text-sm text-ink">
          <input
            id="isHidden"
            type="checkbox"
            className="size-4 rounded border-line-strong accent-[var(--color-ink)]"
            {...register("isHidden")}
          />
          Hidden from the store
        </label>

        <fieldset className="space-y-3 rounded-md border border-line p-3">
          <legend className="t-label px-1">Mongolian</legend>
          <FormField label="Name" htmlFor="nameMn" error={errors.nameMn?.message} required>
            <Input id="nameMn" invalid={Boolean(errors.nameMn)} {...register("nameMn")} />
          </FormField>
          <FormField label="Description" htmlFor="descriptionMn" error={errors.descriptionMn?.message}>
            <Textarea
              id="descriptionMn"
              className="min-h-16"
              invalid={Boolean(errors.descriptionMn)}
              {...register("descriptionMn")}
            />
          </FormField>
        </fieldset>

        <fieldset className="space-y-3 rounded-md border border-line p-3">
          <legend className="t-label px-1">English</legend>
          <FormField label="Name" htmlFor="nameEn" error={errors.nameEn?.message}>
            <Input id="nameEn" invalid={Boolean(errors.nameEn)} {...register("nameEn")} />
          </FormField>
          <FormField label="Description" htmlFor="descriptionEn" error={errors.descriptionEn?.message}>
            <Textarea
              id="descriptionEn"
              className="min-h-16"
              invalid={Boolean(errors.descriptionEn)}
              {...register("descriptionEn")}
            />
          </FormField>
        </fieldset>
      </form>
    </Dialog>
  );
}
