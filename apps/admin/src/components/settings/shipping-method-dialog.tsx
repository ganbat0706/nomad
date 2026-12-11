"use client";

import { useEffect, useId } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import type { ShippingMethod } from "@/app/(dashboard)/settings/_lib/settings";
import { FormField } from "@/components/form-field";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input, Textarea } from "@/components/ui/input";
import { apiCreate, apiUpdate, errorMessage } from "@/lib/api";

const schema = z.object({
  code: z
    .string()
    .trim()
    .min(1, "Enter a code")
    .max(50, "Code cannot exceed 50 characters")
    .regex(/^[a-z0-9_-]+$/, "The code may only contain lowercase letters, numbers and hyphens"),
  name: z.string().trim().min(1, "Enter a name").max(200, "Name cannot exceed 200 characters"),
  description: z.string().trim(),
  price: z
    .number({ message: "Enter the price as a number" })
    .int("The price must be a whole number")
    .min(0, "The price cannot be negative"),
  freeAbove: z
    .number({ message: "Enter the threshold as a number" })
    .int("The threshold must be a whole number")
    .min(0, "The threshold cannot be negative"),
  estimatedDays: z
    .number({ message: "Enter the number of days" })
    .int("Days must be a whole number")
    .min(0, "Days cannot be negative"),
  sortOrder: z
    .number({ message: "Enter the sort order as a number" })
    .int("The sort order must be a whole number")
    .min(0, "The sort order cannot be negative"),
  isDisabled: z.boolean(),
});

type ShippingValues = z.infer<typeof schema>;

const EMPTY: ShippingValues = {
  code: "",
  name: "",
  description: "",
  price: 0,
  freeAbove: 0,
  estimatedDays: 1,
  sortOrder: 0,
  isDisabled: false,
};

function valuesOf(method: ShippingMethod | null): ShippingValues {
  if (!method) return EMPTY;
  return {
    code: method.code,
    name: method.name,
    description: method.description,
    price: method.price,
    freeAbove: method.freeAbove,
    estimatedDays: method.estimatedDays,
    sortOrder: method.sortOrder,
    isDisabled: method.isDisabled,
  };
}

/** Add shipping method/засах цонх. Нэмэх, устгах аль аль нь `shippingMethod.update` эрхээр явна. */
export function ShippingMethodDialog({
  open,
  method,
  onClose,
  onSaved,
}: {
  open: boolean;
  method: ShippingMethod | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const formId = useId();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ShippingValues>({ resolver: zodResolver(schema), defaultValues: EMPTY });

  useEffect(() => {
    if (open) reset(valuesOf(method));
  }, [open, method, reset]);

  async function onSubmit(values: ShippingValues) {
    try {
      const response = method
        ? await apiUpdate<ShippingMethod>("shipping/method", method.id, values)
        : await apiCreate<ShippingMethod>("shipping/method", values);
      toast.success(response.responseMsg);
      onSaved();
    } catch (caught) {
      toast.error(errorMessage(caught));
    }
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={method ? "Edit shipping method" : "Add shipping method"}
      description="Prices are whole tugriks."
      className="max-w-2xl"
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
      <form
        id={formId}
        onSubmit={handleSubmit(onSubmit)}
        className="grid gap-4 sm:grid-cols-2"
        noValidate
      >
        <FormField
          label="Code"
          htmlFor="shippingCode"
          error={errors.code?.message}
          hint="Example: standard, express"
          required
        >
          <Input id="shippingCode" invalid={Boolean(errors.code)} {...register("code")} />
        </FormField>

        <FormField label="Name" htmlFor="shippingName" error={errors.name?.message} required>
          <Input id="shippingName" invalid={Boolean(errors.name)} {...register("name")} />
        </FormField>

        <FormField label="Price (₮)" htmlFor="shippingPrice" error={errors.price?.message}>
          <Input
            id="shippingPrice"
            type="number"
            min={0}
            invalid={Boolean(errors.price)}
            {...register("price", { valueAsNumber: true })}
          />
        </FormField>

        <FormField
          label="Free shipping over (₮)"
          htmlFor="shippingFreeAbove"
          error={errors.freeAbove?.message}
          hint="0 means shipping is never free"
        >
          <Input
            id="shippingFreeAbove"
            type="number"
            min={0}
            invalid={Boolean(errors.freeAbove)}
            {...register("freeAbove", { valueAsNumber: true })}
          />
        </FormField>

        <FormField
          label="Delivery time (days)"
          htmlFor="shippingDays"
          error={errors.estimatedDays?.message}
        >
          <Input
            id="shippingDays"
            type="number"
            min={0}
            invalid={Boolean(errors.estimatedDays)}
            {...register("estimatedDays", { valueAsNumber: true })}
          />
        </FormField>

        <FormField label="Sort order" htmlFor="shippingSortOrder" error={errors.sortOrder?.message}>
          <Input
            id="shippingSortOrder"
            type="number"
            min={0}
            invalid={Boolean(errors.sortOrder)}
            {...register("sortOrder", { valueAsNumber: true })}
          />
        </FormField>

        <FormField
          label="Description"
          htmlFor="shippingDescription"
          error={errors.description?.message}
          className="sm:col-span-2"
        >
          <Textarea id="shippingDescription" {...register("description")} />
        </FormField>

        <label className="flex items-center gap-2 text-sm text-ink sm:col-span-2">
          <input
            type="checkbox"
            className="size-4 accent-[var(--color-ink)]"
            {...register("isDisabled")}
          />
          Disabled (not offered at checkout)
        </label>
      </form>
    </Dialog>
  );
}
