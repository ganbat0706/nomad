"use client";

import { Layers, Plus, Trash } from "lucide-react";
import { useFieldArray, type UseFormReturn } from "react-hook-form";

import { EmptyState } from "@/components/empty-state";
import { FormSection } from "@/components/products/form-section";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { ProductFormValues } from "@/app/(dashboard)/products/product-schema";

/**
 * Option (Size, Color...). Variant (variant) эдгээрийн хослолоор үүсдэг.
 * Variantт ашиглагдаж буй утгыг хасах оролдлогыг backend татгалзана.
 */
export function ProductOptionsSection({ form }: { form: UseFormReturn<ProductFormValues> }) {
  const {
    control,
    register,
    formState: { errors },
  } = form;
  const { fields, append, remove } = useFieldArray({ control, name: "options" });

  return (
    <FormSection
      title="Option"
      description="For example “Size” → S, M, L. Variants are built from their combinations."
      actions={
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={() => append({ id: "", name: "", values: [{ id: "", value: "", hex: "" }] })}
        >
          <Plus className="size-4" aria-hidden />
          Add option
        </Button>
      }
    >
      {fields.length === 0 ? (
        <EmptyState
          icon={Layers}
          title="No options"
          description="Variants cannot be generated for a product with no options."
        />
      ) : (
        <ul className="space-y-4">
          {fields.map((field, index) => (
            <li key={field.id} className="rounded-md border border-line p-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div className="w-full space-y-1.5 sm:max-w-xs">
                  <Label htmlFor={`option-name-${field.id}`}>Option name</Label>
                  <Input
                    id={`option-name-${field.id}`}
                    placeholder="Size"
                    autoComplete="off"
                    invalid={Boolean(errors.options?.[index]?.name)}
                    {...register(`options.${index}.name`)}
                  />
                  {errors.options?.[index]?.name ? (
                    <p className="text-xs text-accent" role="alert">
                      {errors.options[index]?.name?.message}
                    </p>
                  ) : null}
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => remove(index)}
                  className="text-accent"
                >
                  <Trash className="size-4" aria-hidden />
                  Remove option
                </Button>
              </div>

              <OptionValues form={form} optionIndex={index} />
            </li>
          ))}
        </ul>
      )}
    </FormSection>
  );
}

/** Нэг сонголтын утгууд — өнгөнд hex код (#RRGGBB) оруулж болно. */
function OptionValues({
  form,
  optionIndex,
}: {
  form: UseFormReturn<ProductFormValues>;
  optionIndex: number;
}) {
  const {
    control,
    register,
    watch,
    formState: { errors },
  } = form;
  const { fields, append, remove } = useFieldArray({
    control,
    name: `options.${optionIndex}.values`,
  });
  const valuesError = errors.options?.[optionIndex]?.values;

  return (
    <div className="mt-4 space-y-2 border-t border-line pt-4">
      <div className="flex items-center justify-between">
        <p className="t-label">Values</p>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => append({ id: "", value: "", hex: "" })}
        >
          <Plus className="size-4" aria-hidden />
          Add value
        </Button>
      </div>

      {valuesError?.message ? (
        <p className="text-xs text-accent" role="alert">
          {valuesError.message}
        </p>
      ) : null}

      <ul className="space-y-2">
        {fields.map((field, valueIndex) => {
          const hex = watch(`options.${optionIndex}.values.${valueIndex}.hex`);
          const rowError = valuesError?.[valueIndex];
          return (
            <li key={field.id} className="flex flex-wrap items-start gap-2">
              <div className="min-w-40 flex-1 space-y-1">
                <Label className="sr-only" htmlFor={`value-${field.id}`}>
                  Value
                </Label>
                <Input
                  id={`value-${field.id}`}
                  className="h-9"
                  placeholder="M"
                  autoComplete="off"
                  invalid={Boolean(rowError?.value)}
                  {...register(`options.${optionIndex}.values.${valueIndex}.value`)}
                />
                {rowError?.value ? (
                  <p className="text-xs text-accent" role="alert">
                    {rowError.value.message}
                  </p>
                ) : null}
              </div>

              <div className="w-40 space-y-1">
                <Label className="sr-only" htmlFor={`hex-${field.id}`}>
                  Colour code
                </Label>
                <div className="flex items-center gap-2">
                  <span
                    aria-hidden
                    className="size-6 shrink-0 rounded-full border border-line-strong"
                    style={{ backgroundColor: isHex(hex) ? hex : "transparent" }}
                  />
                  <Input
                    id={`hex-${field.id}`}
                    className="h-9"
                    placeholder="#111111"
                    autoComplete="off"
                    spellCheck={false}
                    invalid={Boolean(rowError?.hex)}
                    {...register(`options.${optionIndex}.values.${valueIndex}.hex`)}
                  />
                </div>
                {rowError?.hex ? (
                  <p className="text-xs text-accent" role="alert">
                    {rowError.hex.message}
                  </p>
                ) : null}
              </div>

              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Remove value"
                onClick={() => remove(valueIndex)}
              >
                <Trash className="size-4 text-accent" aria-hidden />
              </Button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function isHex(value: string | undefined): boolean {
  return typeof value === "string" && /^#[0-9a-fA-F]{6}$/.test(value);
}
