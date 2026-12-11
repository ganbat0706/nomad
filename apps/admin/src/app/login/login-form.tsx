"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { FormField } from "@/components/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { ApiResponse } from "@/lib/types";

const schema = z.object({
  username: z.string().trim().min(1, "Хэрэглэгчийн нэрээ оруулна уу"),
  password: z.string().min(1, "Нууц үгээ оруулна уу"),
});

type LoginValues = z.infer<typeof schema>;

/**
 * Нэвтрэлтийн форм. Нууц үг нь /api/session route handler руу л явна —
 * тэндээс backend рүү дамжиж, токен httpOnly cookie-д хадгалагдана.
 */
export function LoginForm({ reason, next }: { reason?: string; next?: string }) {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(
    reason === "expired" ? "Нэвтрэх хугацаа дууссан байна. Дахин нэвтэрнэ үү." : null,
  );
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(schema),
    defaultValues: { username: "", password: "" },
  });

  async function onSubmit(values: LoginValues) {
    setServerError(null);
    try {
      const response = await fetch("/api/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const payload: ApiResponse<unknown> = await response.json();

      if (!payload.responseCode) {
        setServerError(payload.responseMsg);
        toast.error(payload.responseMsg);
        return;
      }

      toast.success(payload.responseMsg || "Амжилттай нэвтэрлээ");
      router.replace(next && next.startsWith("/") ? next : "/");
      router.refresh();
    } catch {
      const message = "Серверт холбогдож чадсангүй. Сүлжээгээ шалгана уу.";
      setServerError(message);
      toast.error(message);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-4" noValidate>
      {serverError ? (
        <p
          role="alert"
          className="rounded-[var(--radius-control)] border border-accent/25 bg-accent-soft px-3 py-2 text-xs text-accent"
        >
          {serverError}
        </p>
      ) : null}

      <FormField label="Хэрэглэгчийн нэр" htmlFor="username" error={errors.username?.message} required>
        <Input
          id="username"
          autoComplete="username"
          autoFocus
          invalid={Boolean(errors.username)}
          {...register("username")}
        />
      </FormField>

      <FormField label="Нууц үг" htmlFor="password" error={errors.password?.message} required>
        <div className="relative">
          <Input
            id="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            className="pr-10"
            invalid={Boolean(errors.password)}
            {...register("password")}
          />
          <button
            type="button"
            onClick={() => setShowPassword((value) => !value)}
            aria-label={showPassword ? "Нууц үгийг нуух" : "Нууц үгийг харуулах"}
            className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-[var(--radius-control)] p-1.5 text-muted transition-colors hover:bg-canvas hover:text-ink"
          >
            {showPassword ? <EyeOff className="size-4" aria-hidden /> : <Eye className="size-4" aria-hidden />}
          </button>
        </div>
      </FormField>

      <Button type="submit" className="w-full" loading={isSubmitting}>
        Нэвтрэх
      </Button>
    </form>
  );
}
