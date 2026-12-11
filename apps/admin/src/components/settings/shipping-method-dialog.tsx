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
    .min(1, "Кодыг оруулна уу")
    .max(50, "Код 50 тэмдэгтээс хэтрэхгүй")
    .regex(/^[a-z0-9_-]+$/, "Код зөвхөн латин жижиг үсэг, тоо, зураас агуулна"),
  name: z.string().trim().min(1, "Нэрийг оруулна уу").max(200, "Нэр 200 тэмдэгтээс хэтрэхгүй"),
  description: z.string().trim(),
  price: z
    .number({ message: "Үнийг тоогоор оруулна уу" })
    .int("Үнэ бүхэл тоо байна")
    .min(0, "Үнэ сөрөг байж болохгүй"),
  freeAbove: z
    .number({ message: "Босгыг тоогоор оруулна уу" })
    .int("Босго бүхэл тоо байна")
    .min(0, "Босго сөрөг байж болохгүй"),
  estimatedDays: z
    .number({ message: "Хоногийг тоогоор оруулна уу" })
    .int("Хоног бүхэл тоо байна")
    .min(0, "Хоног сөрөг байж болохгүй"),
  sortOrder: z
    .number({ message: "Эрэмбийг тоогоор оруулна уу" })
    .int("Эрэмбэ бүхэл тоо байна")
    .min(0, "Эрэмбэ сөрөг байж болохгүй"),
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

/** Хүргэлтийн арга нэмэх/засах цонх. Нэмэх, устгах аль аль нь `shippingMethod.update` эрхээр явна. */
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
      title={method ? "Хүргэлтийн арга засах" : "Хүргэлтийн арга нэмэх"}
      description="Үнэ төгрөгөөр, бүхэл тоогоор бичнэ."
      className="max-w-2xl"
      footer={
        <>
          <Button variant="secondary" type="button" onClick={onClose} disabled={isSubmitting}>
            Болих
          </Button>
          <Button type="submit" form={formId} loading={isSubmitting}>
            Хадгалах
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
          label="Код"
          htmlFor="shippingCode"
          error={errors.code?.message}
          hint="Жишээ: standard, express"
          required
        >
          <Input id="shippingCode" invalid={Boolean(errors.code)} {...register("code")} />
        </FormField>

        <FormField label="Нэр" htmlFor="shippingName" error={errors.name?.message} required>
          <Input id="shippingName" invalid={Boolean(errors.name)} {...register("name")} />
        </FormField>

        <FormField label="Үнэ (₮)" htmlFor="shippingPrice" error={errors.price?.message}>
          <Input
            id="shippingPrice"
            type="number"
            min={0}
            invalid={Boolean(errors.price)}
            {...register("price", { valueAsNumber: true })}
          />
        </FormField>

        <FormField
          label="Үнэгүй болох дүн (₮)"
          htmlFor="shippingFreeAbove"
          error={errors.freeAbove?.message}
          hint="0 бол хэзээ ч үнэгүй болохгүй"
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
          label="Хүргэх хугацаа (хоног)"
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

        <FormField label="Эрэмбэ" htmlFor="shippingSortOrder" error={errors.sortOrder?.message}>
          <Input
            id="shippingSortOrder"
            type="number"
            min={0}
            invalid={Boolean(errors.sortOrder)}
            {...register("sortOrder", { valueAsNumber: true })}
          />
        </FormField>

        <FormField
          label="Тайлбар"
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
          Идэвхгүй болгох (төлбөр төлөх хэсэгт санал болгохгүй)
        </label>
      </form>
    </Dialog>
  );
}
