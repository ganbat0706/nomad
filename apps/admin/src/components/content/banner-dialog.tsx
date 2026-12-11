"use client";

import { useEffect, useId } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { ImageOff } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import {
  BANNER_PLACEMENTS,
  toApiDateTime,
  toInputDateTime,
  type Banner,
} from "@/app/(dashboard)/content/_lib/content";
import { FormField } from "@/components/form-field";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { apiCreate, apiUpdate, errorMessage } from "@/lib/api";

const schema = z.object({
  placement: z.string().min(1, "Select a placement"),
  title: z.string().trim().max(200, "Title cannot exceed 200 characters"),
  subtitle: z.string().trim().max(300, "Subtitle cannot exceed 300 characters"),
  imageUrl: z.string().trim().min(1, "Enter the image URL"),
  linkUrl: z.string().trim(),
  sortOrder: z
    .number({ message: "Enter the sort order as a number" })
    .int("The sort order must be a whole number")
    .min(0, "The sort order cannot be negative"),
  isHidden: z.boolean(),
  startsAt: z.string(),
  endsAt: z.string(),
});

type BannerValues = z.infer<typeof schema>;

const EMPTY: BannerValues = {
  placement: BANNER_PLACEMENTS[0].value,
  title: "",
  subtitle: "",
  imageUrl: "",
  linkUrl: "",
  sortOrder: 0,
  isHidden: false,
  startsAt: "",
  endsAt: "",
};

function valuesOf(banner: Banner | null): BannerValues {
  if (!banner) return EMPTY;
  return {
    placement: banner.placement,
    title: banner.title,
    subtitle: banner.subtitle,
    imageUrl: banner.imageUrl,
    linkUrl: banner.linkUrl,
    sortOrder: banner.sortOrder,
    isHidden: banner.isHidden,
    startsAt: toInputDateTime(banner.startsAt),
    endsAt: toInputDateTime(banner.endsAt),
  };
}

/** Add banner/засах цонх. `banner` null бол шинээр нэмнэ. */
export function BannerDialog({
  open,
  banner,
  onClose,
  onSaved,
}: {
  open: boolean;
  banner: Banner | null;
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
    formState: { errors, isSubmitting },
  } = useForm<BannerValues>({ resolver: zodResolver(schema), defaultValues: EMPTY });

  useEffect(() => {
    if (open) reset(valuesOf(banner));
  }, [open, banner, reset]);

  const imageUrl = watch("imageUrl");

  async function onSubmit(values: BannerValues) {
    const startsAt = toApiDateTime(values.startsAt);
    const endsAt = toApiDateTime(values.endsAt);
    if (startsAt && endsAt && new Date(endsAt) < new Date(startsAt)) {
      setError("endsAt", { message: "The end date cannot be before the start date" });
      return;
    }

    const body = { ...values, startsAt, endsAt };
    try {
      const response = banner
        ? await apiUpdate<Banner>("banner", banner.id, body)
        : await apiCreate<Banner>("banner", body);
      toast.success(response.responseMsg);
      onSaved();
    } catch (error) {
      toast.error(errorMessage(error));
    }
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={banner ? "Edit banner" : "Add banner"}
      description="Enter an image URL to see a preview below."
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
        <FormField label="Placement" htmlFor="placement" error={errors.placement?.message} required>
          <Select id="placement" invalid={Boolean(errors.placement)} {...register("placement")}>
            {BANNER_PLACEMENTS.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </Select>
        </FormField>

        <FormField
          label="Sort order"
          htmlFor="sortOrder"
          error={errors.sortOrder?.message}
          hint="Lower numbers appear first"
        >
          <Input
            id="sortOrder"
            type="number"
            min={0}
            invalid={Boolean(errors.sortOrder)}
            {...register("sortOrder", { valueAsNumber: true })}
          />
        </FormField>

        <FormField label="Title" htmlFor="title" error={errors.title?.message}>
          <Input id="title" invalid={Boolean(errors.title)} {...register("title")} />
        </FormField>

        <FormField label="Subtitle" htmlFor="subtitle" error={errors.subtitle?.message}>
          <Input id="subtitle" invalid={Boolean(errors.subtitle)} {...register("subtitle")} />
        </FormField>

        <FormField
          label="Image URL"
          htmlFor="imageUrl"
          error={errors.imageUrl?.message}
          required
          className="sm:col-span-2"
        >
          <Input
            id="imageUrl"
            placeholder="https://..."
            invalid={Boolean(errors.imageUrl)}
            {...register("imageUrl")}
          />
        </FormField>

        <div className="sm:col-span-2">
          <BannerPreview url={imageUrl} />
        </div>

        <FormField
          label="Link opened on click"
          htmlFor="linkUrl"
          error={errors.linkUrl?.message}
          hint="Example: /products/khuurag"
          className="sm:col-span-2"
        >
          <Input id="linkUrl" invalid={Boolean(errors.linkUrl)} {...register("linkUrl")} />
        </FormField>

        <FormField label="Starts" htmlFor="startsAt" error={errors.startsAt?.message}>
          <Input id="startsAt" type="datetime-local" {...register("startsAt")} />
        </FormField>

        <FormField label="Ends" htmlFor="endsAt" error={errors.endsAt?.message}>
          <Input
            id="endsAt"
            type="datetime-local"
            invalid={Boolean(errors.endsAt)}
            {...register("endsAt")}
          />
        </FormField>

        <label className="flex items-center gap-2 text-sm text-ink sm:col-span-2">
          <input type="checkbox" className="size-4 accent-[var(--color-ink)]" {...register("isHidden")} />
          Hidden (not shown in the store)
        </label>
      </form>
    </Dialog>
  );
}

function BannerPreview({ url }: { url: string }) {
  if (!url.trim()) {
    return (
      <div className="flex h-28 items-center justify-center gap-2 rounded-md border border-dashed border-line-strong text-xs text-muted">
        <ImageOff className="size-4" aria-hidden />
        No image URL entered
      </div>
    );
  }
  return (
    // Image гадны домэйноос ирдэг тул next/image-ийн тохиргоо шаардахгүй <img> ашиглав.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={url}
      alt="Banner preview"
      className="h-28 w-full rounded-md border border-line object-cover"
    />
  );
}
