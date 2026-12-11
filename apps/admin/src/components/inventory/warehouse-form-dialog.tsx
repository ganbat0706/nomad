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
import { apiCreate, apiUpdate, errorMessage } from "@/lib/api";

import type { Warehouse } from "./types";

const FORM_ID = "warehouse-form";

const schema = z.object({
  code: z
    .string()
    .trim()
    .min(1, "Warehouse code is required")
    .max(50, "Code cannot exceed 50 characters"),
  name: z
    .string()
    .trim()
    .min(1, "Warehouse name is required")
    .max(200, "Name cannot exceed 200 characters"),
  address: z.string().max(500, "The address cannot exceed 500 characters"),
  isDefault: z.boolean(),
});

type WarehouseValues = z.infer<typeof schema>;

export function WarehouseFormDialog({
  open,
  warehouse,
  onClose,
  onSaved,
}: {
  open: boolean;
  /** null бол шинээр үүсгэнэ. */
  warehouse: Warehouse | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<WarehouseValues>({
    resolver: zodResolver(schema),
    defaultValues: { code: "", name: "", address: "", isDefault: false },
  });

  useEffect(() => {
    if (!open) return;
    reset({
      code: warehouse?.code ?? "",
      name: warehouse?.name ?? "",
      address: warehouse?.address ?? "",
      isDefault: warehouse?.isDefault ?? false,
    });
  }, [open, warehouse, reset]);

  async function onSubmit(values: WarehouseValues) {
    const body = {
      code: values.code.trim().toUpperCase(),
      name: values.name.trim(),
      address: values.address.trim(),
      isDefault: values.isDefault,
    };
    try {
      const response = warehouse
        ? await apiUpdate<Warehouse>("warehouse", warehouse.id, body)
        : await apiCreate<Warehouse>("warehouse", body);
      toast.success(response.responseMsg || "Saved");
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
      title={warehouse ? "Edit warehouse" : "New warehouse"}
      description="The code must be unique and is upper-cased automatically."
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
      <form id={FORM_ID} onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <FormField label="Code" htmlFor="warehouse-code" error={errors.code?.message} required>
          <Input
            id="warehouse-code"
            autoFocus
            autoComplete="off"
            className="font-mono uppercase"
            invalid={Boolean(errors.code)}
            {...register("code", {
              onChange: (event: React.ChangeEvent<HTMLInputElement>) =>
                setValue("code", event.target.value.toUpperCase()),
            })}
          />
        </FormField>

        <FormField label="Name" htmlFor="warehouse-name" error={errors.name?.message} required>
          <Input
            id="warehouse-name"
            autoComplete="off"
            invalid={Boolean(errors.name)}
            {...register("name")}
          />
        </FormField>

        <FormField label="Address" htmlFor="warehouse-address" error={errors.address?.message}>
          <Textarea
            id="warehouse-address"
            invalid={Boolean(errors.address)}
            {...register("address")}
          />
        </FormField>

        <label className="flex items-start gap-2.5 rounded-md border border-line bg-canvas px-3 py-2.5">
          <input
            id="warehouse-default"
            type="checkbox"
            className="mt-0.5 size-4 accent-[var(--color-ink)]"
            {...register("isDefault")}
          />
          <span className="space-y-0.5">
            <span className="block text-sm font-medium text-ink">Default warehouse</span>
            <span className="block text-xs text-muted">
              The store sells from this warehouse. Only one can be the default, so the
              previous one is cleared automatically.
            </span>
          </span>
        </label>
      </form>
    </Dialog>
  );
}
