"use client";

import { useEffect, useId } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import {
  parseSettingValue,
  settingValueKind,
  settingValueToInput,
  SETTING_VALUE_KINDS,
  type Setting,
} from "@/app/(dashboard)/settings/_lib/settings";
import { FormField } from "@/components/form-field";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input, Textarea } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { apiUpdate, errorMessage } from "@/lib/api";

const schema = z.object({
  key: z
    .string()
    .trim()
    .min(1, "Түлхүүрийг оруулна уу")
    .max(100, "Түлхүүр 100 тэмдэгтээс хэтрэхгүй")
    .regex(/^[a-zA-Z0-9_.-]+$/, "Түлхүүр зөвхөн латин үсэг, тоо, цэг, доогуур зураас агуулна"),
  description: z.string().trim(),
  kind: z.enum(["text", "number", "boolean", "json"]),
  value: z.string(),
});

type SettingValues = z.infer<typeof schema>;

const EMPTY: SettingValues = { key: "", description: "", kind: "text", value: "" };

function valuesOf(setting: Setting | null): SettingValues {
  if (!setting) return EMPTY;
  const kind = settingValueKind(setting.value);
  return {
    key: setting.key,
    description: setting.description,
    kind,
    value: settingValueToInput(setting.value, kind),
  };
}

/**
 * Тохиргоо нэмэх/засах цонх. Backend-д create endpoint байхгүй —
 * `PUT /core/setting/{key}` нь түлхүүр байхгүй бол өөрөө үүсгэнэ.
 */
export function SettingDialog({
  open,
  setting,
  onClose,
  onSaved,
}: {
  open: boolean;
  setting: Setting | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const formId = useId();
  const {
    register,
    handleSubmit,
    reset,
    watch,
    setError,
    setValue,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<SettingValues>({ resolver: zodResolver(schema), defaultValues: EMPTY });

  useEffect(() => {
    if (open) reset(valuesOf(setting));
  }, [open, setting, reset]);

  const kind = watch("kind");

  // Төрөл сольсон үед хуучин текст шинэ талбарт тохирохгүй үлдэхээс сэргийлнэ.
  useEffect(() => {
    if (kind !== "boolean") return;
    const current = getValues("value");
    if (current !== "true" && current !== "false") setValue("value", "false");
  }, [kind, getValues, setValue]);

  async function onSubmit(values: SettingValues) {
    const parsed = parseSettingValue(values.kind, values.value);
    if (!parsed.ok) {
      setError("value", { message: parsed.message });
      return;
    }
    try {
      const response = await apiUpdate<Setting>("setting", values.key, {
        value: parsed.value,
        description: values.description,
      });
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
      title={setting ? "Тохиргоо засах" : "Тохиргоо нэмэх"}
      description={
        setting
          ? "Түлхүүрийг өөрчлөх боломжгүй — шинэ түлхүүр нэмэхийг хүсвэл шинээр үүсгэнэ үү."
          : "Шинэ түлхүүр анх хадгалах үедээ үүснэ."
      }
      className="max-w-xl"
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
      <form id={formId} onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <FormField
          label="Түлхүүр"
          htmlFor="settingKey"
          error={errors.key?.message}
          hint="Жишээ: shop.phone, checkout.minTotal"
          required
        >
          <Input
            id="settingKey"
            readOnly={Boolean(setting)}
            className={setting ? "bg-canvas" : undefined}
            invalid={Boolean(errors.key)}
            {...register("key")}
          />
        </FormField>

        <FormField label="Утгын төрөл" htmlFor="settingKind" error={errors.kind?.message}>
          <Select id="settingKind" invalid={Boolean(errors.kind)} {...register("kind")}>
            {SETTING_VALUE_KINDS.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </Select>
        </FormField>

        <FormField label="Утга" htmlFor="settingValue" error={errors.value?.message} required>
          {kind === "boolean" ? (
            <Select id="settingValue" invalid={Boolean(errors.value)} {...register("value")}>
              <option value="true">Тийм</option>
              <option value="false">Үгүй</option>
            </Select>
          ) : kind === "json" ? (
            <Textarea
              id="settingValue"
              className="min-h-40 font-mono text-xs"
              placeholder='{ "key": "value" }'
              invalid={Boolean(errors.value)}
              {...register("value")}
            />
          ) : (
            <Input
              id="settingValue"
              type={kind === "number" ? "number" : "text"}
              step="any"
              invalid={Boolean(errors.value)}
              {...register("value")}
            />
          )}
        </FormField>

        <FormField
          label="Тайлбар"
          htmlFor="settingDescription"
          error={errors.description?.message}
          hint="Энэ тохиргоо юунд хэрэглэгддэгийг богинохон бичнэ"
        >
          <Input id="settingDescription" {...register("description")} />
        </FormField>
      </form>
    </Dialog>
  );
}
