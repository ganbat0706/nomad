"use client";

import { ArrowDown, ArrowUp, ImageOff, Plus, Trash } from "lucide-react";
import { useFieldArray, type UseFormReturn } from "react-hook-form";

import { EmptyState } from "@/components/empty-state";
import { FormSection } from "@/components/products/form-section";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { ProductFormValues } from "@/app/(dashboard)/products/product-schema";

/**
 * Зураг — одоогоор зөвхөн URL-ээр нэмнэ (файл upload backend дээр байхгүй).
 * Дараалал нь мөрийн байрлалаар тодорхойлогдож, хадгалахад sortOrder болно.
 */
export function ProductImagesSection({ form }: { form: UseFormReturn<ProductFormValues> }) {
  const {
    control,
    register,
    watch,
    formState: { errors },
  } = form;
  const { fields, append, remove, move } = useFieldArray({ control, name: "images" });

  return (
    <FormSection
      title="Зураг"
      description="Эхний зураг нь жагсаалт болон дэлгүүрийн нүүрэнд харагдана."
      actions={
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={() => append({ id: "", variantId: null, url: "", alt: "" })}
        >
          <Plus className="size-4" aria-hidden />
          Зураг нэмэх
        </Button>
      }
    >
      {fields.length === 0 ? (
        <EmptyState
          icon={ImageOff}
          title="Зураг алга"
          description="“Зураг нэмэх” товчоор зургийн хаяг (URL) оруулна уу."
        />
      ) : (
        <ul className="space-y-3">
          {fields.map((field, index) => {
            const url = watch(`images.${index}.url`);
            const rowError = errors.images?.[index];
            return (
              <li
                key={field.id}
                className="flex flex-col gap-3 rounded-md border border-line p-3 sm:flex-row sm:items-start"
              >
                <Preview url={url} />

                <div className="grid flex-1 gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor={`image-url-${field.id}`}>Зургийн хаяг (URL)</Label>
                    <Input
                      id={`image-url-${field.id}`}
                      placeholder="https://..."
                      autoComplete="off"
                      spellCheck={false}
                      invalid={Boolean(rowError?.url)}
                      {...register(`images.${index}.url`)}
                    />
                    {rowError?.url ? (
                      <p className="text-xs text-accent" role="alert">
                        {rowError.url.message}
                      </p>
                    ) : null}
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor={`image-alt-${field.id}`}>Тайлбар (alt)</Label>
                    <Input
                      id={`image-alt-${field.id}`}
                      autoComplete="off"
                      invalid={Boolean(rowError?.alt)}
                      {...register(`images.${index}.alt`)}
                    />
                    {rowError?.alt ? (
                      <p className="text-xs text-accent" role="alert">
                        {rowError.alt.message}
                      </p>
                    ) : null}
                  </div>
                </div>

                <div className="flex items-center gap-1 sm:pt-6">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`${index + 1}-р зургийг дээш`}
                    disabled={index === 0}
                    onClick={() => move(index, index - 1)}
                  >
                    <ArrowUp className="size-4" aria-hidden />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`${index + 1}-р зургийг доош`}
                    disabled={index === fields.length - 1}
                    onClick={() => move(index, index + 1)}
                  >
                    <ArrowDown className="size-4" aria-hidden />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`${index + 1}-р зургийг хасах`}
                    onClick={() => remove(index)}
                  >
                    <Trash className="size-4 text-accent" aria-hidden />
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </FormSection>
  );
}

function Preview({ url }: { url: string }) {
  if (!url.trim()) {
    return (
      <span className="flex size-16 shrink-0 items-center justify-center rounded-md bg-canvas text-muted">
        <ImageOff className="size-5" aria-hidden />
      </span>
    );
  }
  return (
    // Дурын гадаад домэйн тул next/image-ийн remotePatterns шаардагдана —
    // хуваалцсан next.config-ийг энэ хуудсын төлөө өөрчлөхгүй.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={url}
      alt=""
      className="size-16 shrink-0 rounded-md border border-line object-cover"
      loading="lazy"
    />
  );
}
