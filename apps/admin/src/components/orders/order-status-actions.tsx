"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { ConfirmDialog } from "@/components/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { apiDelete, apiFetch, errorMessage } from "@/lib/api";
import {
  canCancel,
  nextStatuses,
  orderStatusLabel,
  type Order,
  type OrderStatus,
} from "@/app/(dashboard)/orders/_lib/order";

/**
 * Төлөв солих, цуцлах. Зөвхөн backend-ийн зөвшөөрдөг дараагийн төлөвүүдийг
 * товч болгож харуулна — татгалзвал серверийн мессежийг шууд үзүүлнэ.
 * Эрх: `order.update` (төлөв), `order.delete` (цуцлах).
 */
export function OrderStatusActions({
  order,
  canUpdate,
  canDelete,
}: {
  order: Order;
  canUpdate: boolean;
  canDelete: boolean;
}) {
  const router = useRouter();
  const [note, setNote] = useState("");
  const [pending, setPending] = useState<string | null>(null);
  const [cancelOpen, setCancelOpen] = useState(false);

  const forward = nextStatuses(order.status).filter(
    (status) => status !== "cancelled",
  );
  const cancellable = canDelete && canCancel(order.status);
  const showForward = canUpdate && forward.length > 0;

  if (!showForward && !cancellable) {
    return (
      <section className="panel p-4 print:hidden" aria-label="Захиалгын үйлдэл">
        <h2 className="text-sm font-semibold text-ink">Үйлдэл</h2>
        <p className="mt-2 text-sm text-muted">
          {canUpdate || canDelete
            ? `"${orderStatusLabel(order.status)}" төлөвөөс цааш шилжих боломжгүй.`
            : "Захиалгын төлөв солих эрх танд байхгүй."}
        </p>
      </section>
    );
  }

  async function changeStatus(status: OrderStatus) {
    setPending(status);
    try {
      const response = await apiFetch<Order>(`/core/order/${order.id}/status`, {
        method: "PUT",
        body: { status, note: note.trim() },
      });
      toast.success(response.responseMsg || "Төлөв шинэчлэгдлээ.");
      setNote("");
      router.refresh();
    } catch (cause) {
      toast.error(errorMessage(cause));
    } finally {
      setPending(null);
    }
  }

  async function cancelOrder() {
    setPending("cancelled");
    try {
      const response = await apiDelete(`order`, order.id, {
        body: { note: note.trim() },
      });
      toast.success(response.responseMsg || "Захиалга цуцлагдлаа.");
      setNote("");
      setCancelOpen(false);
      router.refresh();
    } catch (cause) {
      toast.error(errorMessage(cause));
    } finally {
      setPending(null);
    }
  }

  return (
    <section className="panel p-4 print:hidden" aria-label="Захиалгын үйлдэл">
      <h2 className="text-sm font-semibold text-ink">Төлөв солих</h2>
      <p className="mt-1 text-xs text-muted">
        Одоогийн төлөв: {orderStatusLabel(order.status)}
      </p>

      <div className="mt-3 space-y-1.5">
        <Label htmlFor="order-status-note">Тэмдэглэл (заавал биш)</Label>
        <Textarea
          id="order-status-note"
          value={note}
          onChange={(event) => setNote(event.target.value)}
          placeholder="Төлөв өөрчлөх шалтгаан, хүргэлтийн мэдээлэл..."
          className="min-h-20 text-sm"
          disabled={pending !== null}
        />
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {showForward
          ? forward.map((status) => (
              <Button
                key={status}
                type="button"
                size="sm"
                loading={pending === status}
                disabled={pending !== null}
                onClick={() => changeStatus(status)}
              >
                {orderStatusLabel(status)} болгох
              </Button>
            ))
          : null}
        {cancellable ? (
          <Button
            type="button"
            size="sm"
            variant="danger"
            disabled={pending !== null}
            onClick={() => setCancelOpen(true)}
          >
            Захиалга цуцлах
          </Button>
        ) : null}
      </div>

      <ConfirmDialog
        open={cancelOpen}
        onClose={() => setCancelOpen(false)}
        onConfirm={cancelOrder}
        title="Захиалга цуцлах уу?"
        description={`${order.orderNumber} захиалгыг цуцлахад барьсан үлдэгдэл суларч, бараа дахин худалдаанд гарна. Энэ үйлдлийг буцаах боломжгүй.`}
        confirmLabel="Цуцлах"
        cancelLabel="Болих"
      />
    </section>
  );
}
