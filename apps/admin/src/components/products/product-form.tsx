"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { ProductBasicsSection } from "@/components/products/product-basics-section";
import { ProductImagesSection } from "@/components/products/product-images-section";
import { ProductOptionsSection } from "@/components/products/product-options-section";
import { ProductTranslationsSection } from "@/components/products/product-translations-section";
import { Button, ButtonLink } from "@/components/ui/button";
import { apiCreate, apiUpdate, errorMessage } from "@/lib/api";
import {
  emptyProductValues,
  productFormSchema,
  productToFormValues,
  toProductPayload,
  type ProductFormValues,
} from "@/app/(dashboard)/products/product-schema";
import type { CategoryOption, Product } from "@/app/(dashboard)/products/types";

type ProductFormProps = {
  /** null бол шинэ бараа үүсгэж байна. */
  product: Product | null;
  categories: CategoryOption[];
  categoryError: string | null;
  canSave: boolean;
};

/**
 * Барааны форм. Saveад `POST /core/product` эсвэл `PUT /core/product/:id`
 * дуудна.
 *
 * ⚠️ PUT нь БҮТЭН объектыг авдаг: энэ формын илгээдэг орчуулга, зураг,
 * сонголтын жагсаалтад ороогүй мөрүүд backend дээр УСТГАГДАНА. Yesээс форм
 * нь барааны бүх өгөгдлийг ачаалж, өөрчлөгдөөгүй мөрийг нь ч дахин илгээнэ.
 */
export function ProductForm({ product, categories, categoryError, canSave }: ProductFormProps) {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);

  const form = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues: product ? productToFormValues(product) : emptyProductValues(),
  });

  const {
    handleSubmit,
    reset,
    formState: { isSubmitting },
  } = form;

  async function onSubmit(values: ProductFormValues) {
    setServerError(null);
    const payload = toProductPayload(values);
    try {
      if (product) {
        const response = await apiUpdate<Product>("product", product.id, payload);
        toast.success(response.responseMsg || "Product saved");
        reset(productToFormValues(response.data));
        router.refresh();
        return;
      }
      const response = await apiCreate<Product>("product", payload);
      toast.success(response.responseMsg || "Product created");
      // Variant нэмэхийн тулд засах хуудас руу шилжинэ.
      router.replace(`/products/${response.data.id}`);
      router.refresh();
    } catch (error) {
      const message = errorMessage(error);
      setServerError(message);
      toast.error(message);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      {serverError ? (
        <p
          role="alert"
          className="rounded-md border border-accent/30 bg-accent-soft px-3 py-2 text-xs text-accent"
        >
          {serverError}
        </p>
      ) : null}

      <fieldset disabled={!canSave || isSubmitting} className="space-y-4">
        <ProductBasicsSection
          form={form}
          categories={categories}
          categoryError={categoryError}
        />
        <ProductTranslationsSection form={form} />
        <ProductImagesSection form={form} />
        <ProductOptionsSection form={form} />
      </fieldset>

      <div className="panel sticky bottom-0 flex flex-col gap-3 p-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-muted">
          {product
            ? "Saving replaces the translations, images and options entirely with what is in this form."
            : "Once saved, you can generate variants from the option combinations."}
        </p>
        <div className="flex items-center gap-2">
          <ButtonLink href="/products" variant="secondary" size="sm">
            Cancel
          </ButtonLink>
          {canSave ? (
            <Button type="submit" size="sm" loading={isSubmitting}>
              {product ? "Save" : "Create"}
            </Button>
          ) : null}
        </div>
      </div>
    </form>
  );
}
