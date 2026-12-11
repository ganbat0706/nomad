"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { ConfirmDialog } from "@/components/confirm-dialog";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { apiFetch, errorMessage } from "@/lib/api";
import { formatDateTime, formatPrice } from "@/lib/format";
import {
  isManuallyConfirmable,
  paymentProviderLabel,
  type OrderPayment,
} from "@/app/(dashboard)/orders/_lib/order";

/**
 * Төлбөрийн оролдлогууд. Дансаар/бэлэн төлбөрийг гараар баталгаажуулна
 * (эрх `payment.update`). QPay-г backend гараар баталгаажуулахыг хориглоно.
 */
export function OrderPayments({
  payments,
  canConfirm,
}: {
  payments: OrderPayment[];
  canConfirm: boolean;
}) {
  const router = useRouter();
  const [target, setTarget] = useState<OrderPayment | null>(null);

  async function confirmPayment() {
    if (!target) return;
    try {
      const response = await apiFetch<unknown>(
        `/core/payment/${target.id}/confirm`,
        { method: "POST", body: { note: "Confirmed manually by an administrator." } },
      );
      toast.success(response.responseMsg || "Payment confirmed.");
      setTarget(null);
      router.refresh();
    } catch (cause) {
      toast.error(errorMessage(cause));
    }
  }

  return (
    <section className="panel p-4" aria-label="Payment">
      <h2 className="text-sm font-semibold text-ink">Payment</h2>

      {payments.length === 0 ? (
        <p className="mt-2 text-sm text-muted">
          No payments are recorded on this order.
        </p>
      ) : (
        <ul className="mt-3 space-y-3">
          {payments.map((payment) => (
            <li
              key={payment.id}
              className="rounded-md border border-line p-3"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="space-y-0.5">
                  <p className="text-sm font-medium text-ink">
                    {paymentProviderLabel(payment.provider)}
                  </p>
                  <p className="text-xs text-muted">
                    {payment.paidAt
                      ? `Paid: ${formatDateTime(payment.paidAt)}`
                      : `Created: ${formatDateTime(payment.createdAt)}`}
                  </p>
                  {payment.providerInvoiceId ? (
                    <p className="font-mono text-[11px] text-muted">
                      {payment.providerInvoiceId}
                    </p>
                  ) : null}
                </div>
                <div className="text-right">
                  <p className="font-medium text-ink">
                    {formatPrice(payment.amount)}
                  </p>
                  <StatusBadge status={payment.status} />
                </div>
              </div>

              {canConfirm && isManuallyConfirmable(payment) ? (
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  className="mt-3 print:hidden"
                  onClick={() => setTarget(payment)}
                >
                  Confirm payment
                </Button>
              ) : null}
              {payment.provider === "qpay" && payment.status === "pending" ? (
                <p className="mt-2 text-xs text-muted">
                  QPay payments cannot be confirmed by hand — the provider confirms
                  them itself.
                </p>
              ) : null}
            </li>
          ))}
        </ul>
      )}

      <ConfirmDialog
        open={target !== null}
        onClose={() => setTarget(null)}
        onConfirm={confirmPayment}
        title="Confirm this payment?"
        description={
          target
            ? `${paymentProviderLabel(target.provider)} channel payment of ${formatPrice(
                target.amount,
              )} will be marked as paid. The order is confirmed and the reserved stock is deducted for real.`
            : undefined
        }
        confirmLabel="Confirm"
        cancelLabel="Cancel"
        danger={false}
      />
    </section>
  );
}
