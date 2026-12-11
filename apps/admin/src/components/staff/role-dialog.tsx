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
    .min(1, "Enter a key")
    .regex(/^[a-zA-Z0-9._-]+$/, "The key may only contain letters, numbers and dots"),
  label: z.string().trim().min(1, "Enter a role name"),
  permissions: z.array(z.string()),
});

type RoleValues = z.infer<typeof schema>;

const EMPTY: RoleValues = { key: "", label: "", permissions: [] };

function valuesOf(role: Role | null): RoleValues {
  if (!role) return EMPTY;
  return { key: role.key, label: role.label, permissions: role.permissions ?? [] };
}

/**
 * Add role/засах цонх. `builtin` дүрийг backend засахыг зөвшөөрдөггүй тул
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
      title={role ? (locked ? "System role" : "Edit role") : "Add role"}
      description={
        locked
          ? "System role — cannot be edited. It always holds every permission."
          : "Permissions granted to a role apply immediately to every staff member who has it."
      }
      className="max-w-3xl"
      footer={
        locked ? (
          <Button variant="secondary" type="button" onClick={onClose}>
            Close
          </Button>
        ) : (
          <>
            <Button variant="secondary" type="button" onClick={onClose} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button type="submit" form={formId} loading={isSubmitting}>
              Save
            </Button>
          </>
        )
      }
    >
      <form id={formId} onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        {locked ? (
          <p className="flex items-center gap-2 rounded-md border border-line-strong bg-canvas px-3 py-2 text-xs text-ink-soft">
            <Lock className="size-3.5" aria-hidden />
            System role — cannot be edited
          </p>
        ) : null}

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            label="Key"
            htmlFor="roleKey"
            error={errors.key?.message}
            hint="Example: manager, editor"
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

          <FormField label="Name" htmlFor="roleLabel" error={errors.label?.message} required>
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
            Permissions <span className="text-muted">({selected.length} selected)</span>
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
