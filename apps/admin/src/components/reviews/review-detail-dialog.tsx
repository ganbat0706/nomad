"use client";

import { useState } from "react";
import { Check, Trash2, X } from "lucide-react";
import { toast } from "sonner";

import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { apiDelete, apiFetch, errorMessage } from "@/lib/api";
import { formatDateTime } from "@/lib/format";

import { RatingStars } from "./rating-stars";
import { productDisplayName } from "./review-columns";
import type { ProductNameRow, Review, ReviewStatus } from "./types";

export function ReviewDetailDialog({
  review,
  productNames,
  canUpdate,
  canDelete,
  onClose,
  onChanged,
}: {
  review: Review | null;
  productNames: Map<string, ProductNameRow>;
  canUpdate: boolean;
  canDelete: boolean;
  onClose: () => void;
  onChanged: () => void;
}) {
  const [pending, setPending] = useState<ReviewStatus | "delete" | null>(null);

  if (!review) return null;

  async function changeStatus(status: ReviewStatus) {
    if (!review) return;
    setPending(status);
    try {
      const response = await apiFetch<Review>(`/core/review/${review.id}/status`, {
        method: "PUT",
        body: { status },
      });
      toast.success(response.responseMsg || "Төлөв шинэчлэгдлээ");
      onChanged();
      onClose();
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setPending(null);
    }
  }

  async function remove() {
    if (!review) return;
    setPending("delete");
    try {
      const response = await apiDelete("review", review.id);
      toast.success(response.responseMsg || "Устгалаа");
      onChanged();
      onClose();
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setPending(null);
    }
  }

  const busy = pending !== null;
  const name = productDisplayName(productNames.get(review.productId), review.product?.slug);

  return (
    <Dialog
      open
      onClose={busy ? () => undefined : onClose}
      title="Сэтгэгдлийн дэлгэрэнгүй"
      className="max-w-xl"
      footer={
        <>
          {canDelete ? (
            <Button
              variant="secondary"
              type="button"
              onClick={remove}
              loading={pending === "delete"}
              disabled={busy && pending !== "delete"}
              className="mr-auto"
            >
              <Trash2 className="size-4 text-accent" aria-hidden />
              Устгах
            </Button>
          ) : null}
          {canUpdate ? (
            <>
              <Button
                variant="secondary"
                type="button"
                onClick={() => changeStatus("rejected")}
                loading={pending === "rejected"}
                disabled={busy && pending !== "rejected"}
              >
                <X className="size-4" aria-hidden />
                Татгалзах
              </Button>
              <Button
                type="button"
                onClick={() => changeStatus("approved")}
                loading={pending === "approved"}
                disabled={busy && pending !== "approved"}
              >
                <Check className="size-4" aria-hidden />
                Зөвшөөрөх
              </Button>
            </>
          ) : (
            <Button variant="secondary" type="button" onClick={onClose}>
              Хаах
            </Button>
          )}
        </>
      }
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <RatingStars rating={review.rating} />
          <StatusBadge status={review.status} />
          <span className="text-xs text-muted">{formatDateTime(review.createdAt)}</span>
        </div>

        <dl className="grid gap-x-4 gap-y-2 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-xs text-muted">Бараа</dt>
            <dd className="text-ink">{name}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted">Хэрэглэгч</dt>
            <dd className="text-ink">
              {review.customer?.name || review.authorName || "Зочин"}
              {review.customer?.email ? (
                <span className="block text-xs text-muted">{review.customer.email}</span>
              ) : null}
            </dd>
          </div>
        </dl>

        <div>
          <p className="t-label mb-1">Сэтгэгдэл</p>
          <p className="whitespace-pre-wrap rounded-md border border-line bg-canvas px-3 py-2.5 text-sm text-ink">
            {review.body.trim() || "Текст оруулаагүй байна."}
          </p>
        </div>
      </div>
    </Dialog>
  );
}
