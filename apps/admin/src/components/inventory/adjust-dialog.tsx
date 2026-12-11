"use client";

import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { FormField } from "@/components/form-field";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input, Textarea } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { apiFetch, errorMessage } from "@/lib/api";
import { formatNumber } from "@/lib/format";

import { productName, resolveProduct, variantLabel, type Catalog } from "./catalog";
import { ADJUST_REASONS, type InventoryRow, type Warehouse } from "./types";

const FORM_ID = "inventory-adjust-form";

const schema = z.object({
  variantId: z.string().min(1, "Барааны хувилбараа сонгоно уу"),
  warehouseId: z.string().min(1, "Агуулахаа сонгоно уу"),
  delta: z
    .number({ error: "Өөрчлөх тоогоо оруулна уу" })
    .int("Бүхэл тоо оруулна уу")
    .refine((value) => value !== 0, "Өөрчлөлт 0 байж болохгүй"),
  reason: z.enum(["purchase", "adjust", "return", "cancel"], {
    error: "Шалтгаанаа сонгоно уу",
  }),
  note: z.string().max(500, "Тэмдэглэл 500 тэмдэгтээс хэтрэхгүй"),
});

type AdjustValues = z.infer<typeof schema>;

export function AdjustDialog({
  open,
  row,
  warehouses,
  catalog,
  onClose,
  onSaved,
}: {
  open: boolean;
  /** Мөрөөс нээсэн бол хувилбар, агуулах тогтмол. null бол шинээр сонгоно. */
  row: InventoryRow | null;
  warehouses: Warehouse[];
  catalog: Catalog;
  onClose: () => void;
  onSaved: () => void;
}) {
  const defaultWarehouse = warehouses.find((item) => item.isDefault) ?? warehouses[0];

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<AdjustValues>({
    resolver: zodResolver(schema),
    defaultValues: { variantId: "", warehouseId: "", delta: 0, reason: "purchase", note: "" },
  });

  useEffect(() => {
    if (!open) return;
    reset({
      variantId: row?.variantId ?? "",
      warehouseId: row?.warehouseId ?? defaultWarehouse?.id ?? "",
      delta: 0,
      reason: "purchase",
      note: "",
    });
  }, [open, row, defaultWarehouse?.id, reset]);

  const variant = catalog.variantById.get(watch("variantId")) ?? row?.variant ?? null;
  const product = resolveProduct(catalog, variant);

  async function onSubmit(values: AdjustValues) {
    try {
      const response = await apiFetch<InventoryRow>("/core/inventory/adjust", {
        method: "POST",
        body: {
          variantId: values.variantId,
          warehouseId: values.warehouseId,
          delta: values.delta,
          reason: values.reason,
          note: values.note.trim(),
        },
      });
      toast.success(response.responseMsg || "Үлдэгдэл шинэчлэгдлээ");
      onSaved();
      onClose();
    } catch (error) {
      toast.error(errorMessage(error));
    }
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Үлдэгдэл тохируулах"
      description="Нэмэх бол эерэг, хасах бол сөрөг тоо оруулна. Үлдэгдэл сөрөг болохыг систем зөвшөөрөхгүй."
      footer={
        <>
          <Button variant="secondary" type="button" onClick={onClose} disabled={isSubmitting}>
            Болих
          </Button>
          <Button type="submit" form={FORM_ID} loading={isSubmitting}>
            Хадгалах
          </Button>
        </>
      }
    >
      <form id={FORM_ID} onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        {row ? (
          <div className="rounded-md border border-line bg-canvas px-3 py-2.5">
            <p className="text-sm font-medium text-ink">{productName(product)}</p>
            <p className="mt-0.5 text-xs text-muted">
              {variant?.sku ?? "—"} · {variantLabel(variant)} · {row.warehouse?.name ?? "—"}
            </p>
            <p className="mt-2 text-xs text-muted">
              Нийт <span className="font-semibold text-ink">{formatNumber(row.quantity)}</span> ·
              Барьсан <span className="font-semibold text-ink">{formatNumber(row.reservedQuantity)}</span> ·
              Боломжит{" "}
              <span className="font-semibold text-ink">{formatNumber(row.availableQuantity)}</span>
            </p>
          </div>
        ) : (
          <>
            <FormField
              label="Барааны хувилбар"
              htmlFor="adjust-variant"
              error={errors.variantId?.message}
              required
            >
              <Select
                id="adjust-variant"
                invalid={Boolean(errors.variantId)}
                {...register("variantId")}
              >
                <option value="">— Сонгох —</option>
                {catalog.variants.map((item) => (
                  <option key={item.id} value={item.id}>
                    {productName(resolveProduct(catalog, item))} · {item.sku}
                  </option>
                ))}
              </Select>
            </FormField>

            <FormField
              label="Агуулах"
              htmlFor="adjust-warehouse"
              error={errors.warehouseId?.message}
              required
            >
              <Select
                id="adjust-warehouse"
                invalid={Boolean(errors.warehouseId)}
                {...register("warehouseId")}
              >
                <option value="">— Сонгох —</option>
                {warehouses.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name} ({item.code})
                  </option>
                ))}
              </Select>
            </FormField>
          </>
        )}

        <FormField
          label="Өөрчлөлт (+/−)"
          htmlFor="adjust-delta"
          error={errors.delta?.message}
          hint="Жишээ: 10 гэвэл 10 ширхэг нэмнэ, −3 гэвэл 3 ширхэг хасна."
          required
        >
          <Input
            id="adjust-delta"
            type="number"
            step={1}
            inputMode="numeric"
            invalid={Boolean(errors.delta)}
            {...register("delta", { valueAsNumber: true })}
          />
        </FormField>

        <FormField label="Шалтгаан" htmlFor="adjust-reason" error={errors.reason?.message} required>
          <Select id="adjust-reason" invalid={Boolean(errors.reason)} {...register("reason")}>
            {ADJUST_REASONS.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </Select>
        </FormField>

        <FormField label="Тэмдэглэл" htmlFor="adjust-note" error={errors.note?.message}>
          <Textarea id="adjust-note" invalid={Boolean(errors.note)} {...register("note")} />
        </FormField>
      </form>
    </Dialog>
  );
}
