"use client";

import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { FormField } from "@/components/form-field";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { apiCreate, apiUpdate, errorMessage } from "@/lib/api";
import { formatDate } from "@/lib/format";

import { COUPON_TYPES, type Coupon } from "./types";

const FORM_ID = "coupon-form";

const schema = z
  .object({
    code: z
      .string()
      .trim()
      .min(1, "Хөнгөлөлтийн код заавал бөглөнө")
      .max(50, "Код 50 тэмдэгтээс хэтрэхгүй"),
    type: z.enum(["percent", "fixed", "free_shipping"], { error: "Төрлөө сонгоно уу" }),
    value: z
      .number({ error: "Утгыг тоогоор оруулна уу" })
      .int("Бүхэл тоо оруулна уу")
      .min(0, "Утга сөрөг байж болохгүй"),
    minSubtotal: z
      .number({ error: "Доод дүнг тоогоор оруулна уу" })
      .int("Бүхэл тоо оруулна уу")
      .min(0, "Доод дүн сөрөг байж болохгүй"),
    startsAt: z.string(),
    endsAt: z.string(),
    usageLimit: z
      .number({ error: "Хязгаарыг тоогоор оруулна уу" })
      .int("Бүхэл тоо оруулна уу")
      .min(0, "Хязгаар сөрөг байж болохгүй"),
    isDisabled: z.boolean(),
  })
  .superRefine((values, ctx) => {
    if (values.type === "percent" && values.value > 100) {
      ctx.addIssue({ code: "custom", path: ["value"], message: "Хувь 0-100 хооронд байна" });
    }
    if (values.startsAt && values.endsAt && values.startsAt > values.endsAt) {
      ctx.addIssue({
        code: "custom",
        path: ["endsAt"],
        message: "Дуусах огноо эхлэх огнооноос өмнө байж болохгүй",
      });
    }
  });

type CouponValues = z.infer<typeof schema>;

const EMPTY: CouponValues = {
  code: "",
  type: "percent",
  value: 0,
  minSubtotal: 0,
  startsAt: "",
  endsAt: "",
  usageLimit: 0,
  isDisabled: false,
};

export function CouponFormDialog({
  open,
  coupon,
  onClose,
  onSaved,
}: {
  open: boolean;
  /** null бол шинээр үүсгэнэ. */
  coupon: Coupon | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<CouponValues>({ resolver: zodResolver(schema), defaultValues: EMPTY });

  useEffect(() => {
    if (!open) return;
    reset(
      coupon
        ? {
            code: coupon.code,
            type: coupon.type,
            value: coupon.value,
            minSubtotal: coupon.minSubtotal,
            startsAt: toDateInput(coupon.startsAt),
            endsAt: toDateInput(coupon.endsAt),
            usageLimit: coupon.usageLimit,
            isDisabled: coupon.isDisabled,
          }
        : EMPTY,
    );
  }, [open, coupon, reset]);

  const type = watch("type");

  async function onSubmit(values: CouponValues) {
    const body = {
      code: values.code.trim().toUpperCase(),
      type: values.type,
      value: values.type === "free_shipping" ? 0 : values.value,
      minSubtotal: values.minSubtotal,
      startsAt: toIso(values.startsAt, false),
      endsAt: toIso(values.endsAt, true),
      usageLimit: values.usageLimit,
      isDisabled: values.isDisabled,
    };
    try {
      const response = coupon
        ? await apiUpdate<Coupon>("coupon", coupon.id, body)
        : await apiCreate<Coupon>("coupon", body);
      toast.success(response.responseMsg || "Хадгаллаа");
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
      title={coupon ? "Хөнгөлөлт засах" : "Шинэ хөнгөлөлт"}
      className="max-w-2xl"
      description="Код автоматаар том үсэг болно. Хязгаар 0 бол хязгааргүй гэсэн үг."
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
      <form
        id={FORM_ID}
        onSubmit={handleSubmit(onSubmit)}
        className="grid gap-4 sm:grid-cols-2"
        noValidate
      >
        <FormField label="Код" htmlFor="coupon-code" error={errors.code?.message} required>
          <Input
            id="coupon-code"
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

        <FormField label="Төрөл" htmlFor="coupon-type" error={errors.type?.message} required>
          <Select id="coupon-type" invalid={Boolean(errors.type)} {...register("type")}>
            {COUPON_TYPES.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </Select>
        </FormField>

        {type === "free_shipping" ? null : (
          <FormField
            label={type === "percent" ? "Хувь (0-100)" : "Хөнгөлөх дүн (₮)"}
            htmlFor="coupon-value"
            error={errors.value?.message}
            required
          >
            <Input
              id="coupon-value"
              type="number"
              step={1}
              min={0}
              max={type === "percent" ? 100 : undefined}
              inputMode="numeric"
              invalid={Boolean(errors.value)}
              {...register("value", { valueAsNumber: true })}
            />
          </FormField>
        )}

        <FormField
          label="Доод дүн (₮)"
          htmlFor="coupon-min"
          error={errors.minSubtotal?.message}
          hint="0 бол доод дүнгийн шаардлагагүй."
        >
          <Input
            id="coupon-min"
            type="number"
            step={1}
            min={0}
            inputMode="numeric"
            invalid={Boolean(errors.minSubtotal)}
            {...register("minSubtotal", { valueAsNumber: true })}
          />
        </FormField>

        <FormField label="Эхлэх огноо" htmlFor="coupon-starts" error={errors.startsAt?.message}>
          <Input
            id="coupon-starts"
            type="date"
            invalid={Boolean(errors.startsAt)}
            {...register("startsAt")}
          />
        </FormField>

        <FormField label="Дуусах огноо" htmlFor="coupon-ends" error={errors.endsAt?.message}>
          <Input
            id="coupon-ends"
            type="date"
            invalid={Boolean(errors.endsAt)}
            {...register("endsAt")}
          />
        </FormField>

        <FormField
          label="Хэрэглэх хязгаар"
          htmlFor="coupon-limit"
          error={errors.usageLimit?.message}
          hint={
            coupon && coupon.usedCount > 0
              ? `Аль хэдийн ${coupon.usedCount} удаа ашиглагдсан — үүнээс бага хязгаар тавих боломжгүй.`
              : "0 бол хязгааргүй."
          }
        >
          <Input
            id="coupon-limit"
            type="number"
            step={1}
            min={0}
            inputMode="numeric"
            invalid={Boolean(errors.usageLimit)}
            {...register("usageLimit", { valueAsNumber: true })}
          />
        </FormField>

        <label className="flex items-start gap-2.5 self-end rounded-md border border-line bg-canvas px-3 py-2.5">
          <input
            type="checkbox"
            className="mt-0.5 size-4 accent-[var(--color-ink)]"
            {...register("isDisabled")}
          />
          <span className="space-y-0.5">
            <span className="block text-sm font-medium text-ink">Идэвхгүй</span>
            <span className="block text-xs text-muted">
              Тэмдэглэвэл худалдан авагч энэ кодыг ашиглаж чадахгүй.
            </span>
          </span>
        </label>
      </form>
    </Dialog>
  );
}

/** ISO → `<input type="date">`-ийн утга (Улаанбаатарын огноогоор). */
function toDateInput(value: string | null): string {
  if (!value) return "";
  const text = formatDate(value);
  return text === "—" ? "" : text;
}

/** `<input type="date">` → ISO. Дуусах огноог тухайн өдрийн төгсгөлд тавина. */
function toIso(value: string, endOfDay: boolean): string | null {
  if (!value) return null;
  const date = new Date(`${value}T${endOfDay ? "23:59:59" : "00:00:00"}`);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}
