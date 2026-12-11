"use client";

import { useEffect, useId } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Lock } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import type { PermissionGroup, Role } from "@/app/(dashboard)/staff/_lib/staff";
import { PermissionPicker } from "@/components/staff/permission-picker";
import { FormField } from "@/components/form-field";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { apiCreate, apiUpdate, errorMessage } from "@/lib/api";

const schema = z.object({
  key: z
    .string()
    .trim()
    .min(1, "Түлхүүрийг оруулна уу")
    .regex(/^[a-zA-Z0-9._-]+$/, "Түлхүүр зөвхөн латин үсэг, тоо, цэг агуулна"),
  label: z.string().trim().min(1, "Дүрийн нэрийг оруулна уу"),
  permissions: z.array(z.string()),
});

type RoleValues = z.infer<typeof schema>;

const EMPTY: RoleValues = { key: "", label: "", permissions: [] };

function valuesOf(role: Role | null): RoleValues {
  if (!role) return EMPTY;
  return { key: role.key, label: role.label, permissions: role.permissions ?? [] };
}

/**
 * Дүр нэмэх/засах цонх. `builtin` дүрийг backend засахыг зөвшөөрдөггүй тул
 * зөвхөн харах горимоор нээнэ.
 */
export function RoleDialog({
  open,
  role,
  groups,
  onClose,
  onSaved,
}: {
  open: boolean;
  role: Role | null;
  groups: PermissionGroup[];
  onClose: () => void;
  onSaved: () => void;
}) {
  const formId = useId();
  const locked = Boolean(role?.builtin);
  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<RoleValues>({ resolver: zodResolver(schema), defaultValues: EMPTY });

  useEffect(() => {
    if (open) reset(valuesOf(role));
  }, [open, role, reset]);

  const selected = watch("permissions");

  async function onSubmit(values: RoleValues) {
    try {
      const response = role
        ? await apiUpdate<Role>("role", role.id, values)
        : await apiCreate<Role>("role", values);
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
      title={role ? (locked ? "Системийн дүр" : "Дүр засах") : "Дүр нэмэх"}
      description={
        locked
          ? "Системийн дүр — өөрчлөх боломжгүй. Бүх эрхийг үргэлж агуулна."
          : "Дүрд олгосон эрхүүд тухайн дүртэй бүх ажилтанд шууд нөлөөлнө."
      }
      className="max-w-3xl"
      footer={
        locked ? (
          <Button variant="secondary" type="button" onClick={onClose}>
            Хаах
          </Button>
        ) : (
          <>
            <Button variant="secondary" type="button" onClick={onClose} disabled={isSubmitting}>
              Болих
            </Button>
            <Button type="submit" form={formId} loading={isSubmitting}>
              Хадгалах
            </Button>
          </>
        )
      }
    >
      <form id={formId} onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        {locked ? (
          <p className="flex items-center gap-2 rounded-md border border-line-strong bg-canvas px-3 py-2 text-xs text-ink-soft">
            <Lock className="size-3.5" aria-hidden />
            Системийн дүр — өөрчлөх боломжгүй
          </p>
        ) : null}

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            label="Түлхүүр"
            htmlFor="roleKey"
            error={errors.key?.message}
            hint="Жишээ: manager, editor"
            required
          >
            <Input
              id="roleKey"
              readOnly={locked}
              className={locked ? "bg-canvas" : undefined}
              invalid={Boolean(errors.key)}
              {...register("key")}
            />
          </FormField>

          <FormField label="Нэр" htmlFor="roleLabel" error={errors.label?.message} required>
            <Input
              id="roleLabel"
              readOnly={locked}
              className={locked ? "bg-canvas" : undefined}
              invalid={Boolean(errors.label)}
              {...register("label")}
            />
          </FormField>
        </div>

        <div className="space-y-2">
          <p className="text-xs font-medium text-ink-soft">
            Эрх <span className="text-muted">({selected.length} сонгосон)</span>
          </p>
          <PermissionPicker
            groups={groups}
            selected={selected}
            onChange={(keys) => setValue("permissions", keys, { shouldDirty: true })}
            disabled={locked}
          />
        </div>
      </form>
    </Dialog>
  );
}
