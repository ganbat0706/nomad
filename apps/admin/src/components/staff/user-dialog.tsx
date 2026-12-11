"use client";

import { useEffect, useId, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import {
  MIN_PASSWORD_LENGTH,
  type Role,
  type StaffUser,
} from "@/app/(dashboard)/staff/_lib/staff";
import { FormField } from "@/components/form-field";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { apiCreate, apiUpdate, errorMessage } from "@/lib/api";

const schema = z.object({
  username: z
    .string()
    .trim()
    .min(1, "Нэвтрэх нэрийг оруулна уу")
    .regex(/^[a-zA-Z0-9._-]+$/, "Нэвтрэх нэр зөвхөн латин үсэг, тоо, цэг агуулна"),
  name: z.string().trim().min(1, "Нэрийг оруулна уу"),
  initials: z.string().trim().max(5, "Товчлол 5 тэмдэгтээс хэтрэхгүй"),
  password: z
    .string()
    .refine(
      (value) => value === "" || value.length >= MIN_PASSWORD_LENGTH,
      `Нууц үг дор хаяж ${MIN_PASSWORD_LENGTH} тэмдэгт байна`,
    ),
  active: z.boolean(),
  roles: z.array(z.string()),
});

type UserValues = z.infer<typeof schema>;

const EMPTY: UserValues = {
  username: "",
  name: "",
  initials: "",
  password: "",
  active: true,
  roles: [],
};

function valuesOf(user: StaffUser | null): UserValues {
  if (!user) return EMPTY;
  return {
    username: user.username,
    name: user.name,
    initials: user.initials,
    password: "",
    active: user.active,
    roles: user.roles ?? [],
  };
}

/**
 * Ажилтан нэмэх/засах цонх. Нууц үгийг хэзээ ч буцааж харуулахгүй —
 * засахад хоосон орхивол backend дээр хуучин нууц үг хэвээр үлдэнэ.
 */
export function UserDialog({
  open,
  user,
  roles,
  onClose,
  onSaved,
}: {
  open: boolean;
  user: StaffUser | null;
  roles: Role[];
  onClose: () => void;
  onSaved: () => void;
}) {
  const formId = useId();
  const [showPassword, setShowPassword] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<UserValues>({ resolver: zodResolver(schema), defaultValues: EMPTY });

  useEffect(() => {
    if (open) {
      reset(valuesOf(user));
      setShowPassword(false);
    }
  }, [open, user, reset]);

  async function onSubmit(values: UserValues) {
    if (!user && !values.password) {
      setError("password", { message: "Шинэ ажилтанд нууц үг заавал оруулна" });
      return;
    }
    try {
      const response = user
        ? await apiUpdate<StaffUser>("user", user.id, values)
        : await apiCreate<StaffUser>("user", values);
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
      title={user ? "Ажилтан засах" : "Ажилтан нэмэх"}
      description="Ажилтан сонгосон бүх дүрийнхээ эрхийг нэгтгэж авна."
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
          label="Нэвтрэх нэр"
          htmlFor="staffUsername"
          error={errors.username?.message}
          required
        >
          <Input
            id="staffUsername"
            autoComplete="off"
            invalid={Boolean(errors.username)}
            {...register("username")}
          />
        </FormField>

        <FormField label="Нэр" htmlFor="staffName" error={errors.name?.message} required>
          <Input id="staffName" invalid={Boolean(errors.name)} {...register("name")} />
        </FormField>

        <FormField
          label="Товчлол"
          htmlFor="staffInitials"
          error={errors.initials?.message}
          hint="Дээд мөрөнд харагдах 2 үсэг, жишээ: БГ"
        >
          <Input
            id="staffInitials"
            maxLength={5}
            invalid={Boolean(errors.initials)}
            {...register("initials")}
          />
        </FormField>

        <FormField
          label="Нууц үг"
          htmlFor="staffPassword"
          error={errors.password?.message}
          hint={user ? "Хоосон орхивол хуучин нууц үг хэвээр үлдэнэ" : "Дор хаяж 8 тэмдэгт"}
          required={!user}
        >
          <div className="relative">
            <Input
              id="staffPassword"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              className="pr-10"
              invalid={Boolean(errors.password)}
              {...register("password")}
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              aria-label={showPassword ? "Нууц үгийг нуух" : "Нууц үгийг харуулах"}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-muted hover:text-ink"
            >
              {showPassword ? (
                <EyeOff className="size-4" aria-hidden />
              ) : (
                <Eye className="size-4" aria-hidden />
              )}
            </button>
          </div>
        </FormField>

        <fieldset className="space-y-2 sm:col-span-2">
          <legend className="text-xs font-medium text-ink-soft">Дүр</legend>
          {roles.length === 0 ? (
            <p className="text-xs text-muted">
              Дүр бүртгэгдээгүй байна. “Дүр” табаас эхлээд дүр үүсгэнэ үү.
            </p>
          ) : (
            <div className="grid gap-2 sm:grid-cols-2">
              {roles.map((role) => (
                <label
                  key={role.id}
                  className="flex items-center gap-2 rounded-md border border-line px-3 py-2 text-sm text-ink"
                >
                  <input
                    type="checkbox"
                    value={role.key}
                    className="size-4 accent-[var(--color-ink)]"
                    {...register("roles")}
                  />
                  <span className="min-w-0 truncate">{role.label}</span>
                  <span className="ml-auto font-mono text-[11px] text-muted">{role.key}</span>
                </label>
              ))}
            </div>
          )}
        </fieldset>

        <label className="flex items-center gap-2 text-sm text-ink sm:col-span-2">
          <input type="checkbox" className="size-4 accent-[var(--color-ink)]" {...register("active")} />
          Идэвхтэй (системд нэвтэрч чадна)
        </label>
      </form>
    </Dialog>
  );
}
