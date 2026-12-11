import type { ReactNode } from "react";
import Link from "next/link";

import { StatusBadge } from "@/components/status-badge";
import { formatDateTime, formatPrice } from "@/lib/format";
import {
  FULFILLMENT_STATUS_LABELS,
  totalQuantity,
  type Order,
} from "@/app/(dashboard)/orders/_lib/order";

/** Захиалгын толгой карт — дугаар, огноо, төлөв, нийт дүн. */
export function OrderSummary({ order }: { order: Order }) {
  const customerName =
    order.customer?.name?.trim() || order.receiverName.trim() || "Guest";
  const email = order.customer?.email || order.customerEmail;

  return (
    <section className="panel p-4" aria-label="Order summary">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-semibold tracking-tight text-ink">
              {order.orderNumber}
            </h2>
            <StatusBadge status={order.status} />
            <StatusBadge status={order.paymentStatus} />
          </div>
          <p className="text-xs text-muted">
            {formatDateTime(order.createdAt)} · {totalQuantity(order.items)} items
          </p>
        </div>
        <div className="sm:text-right">
          <p className="t-label">Grand total</p>
          <p className="text-2xl font-semibold tracking-tight text-ink">
            {formatPrice(order.grandTotal)}
          </p>
        </div>
      </div>

      <dl className="mt-4 grid gap-3 border-t border-line pt-4 sm:grid-cols-2 lg:grid-cols-4">
        <Field label="Customer">
          {order.customerId ? (
            <Link
              href={`/customers/${order.customerId}`}
              className="text-ink underline underline-offset-2 hover:text-accent"
            >
              {customerName}
            </Link>
          ) : (
            <span>{customerName}</span>
          )}
          {email ? <p className="text-xs text-muted">{email}</p> : null}
        </Field>
        <Field label="Fulfillment status">
          {FULFILLMENT_STATUS_LABELS[order.fulfillmentStatus] ??
            order.fulfillmentStatus}
        </Field>
        <Field label="Shipping options">
          {order.shippingMethodCode || "—"}
        </Field>
        <Field label="Coupon">{order.couponCode || "—"}</Field>
        {order.confirmedAt ? (
          <Field label="Confirmed">{formatDateTime(order.confirmedAt)}</Field>
        ) : null}
        {order.cancelledAt ? (
          <Field label="Cancelled">{formatDateTime(order.cancelledAt)}</Field>
        ) : null}
        {order.reservedUntil && order.status === "pending" ? (
          <Field label="Stock hold time">
            {formatDateTime(order.reservedUntil)}
          </Field>
        ) : null}
      </dl>

      {order.note ? (
        <p className="mt-4 rounded-md bg-canvas p-3 text-sm text-ink-soft">
          <span className="t-label mr-2">Customer note</span>
          {order.note}
        </p>
      ) : null}
    </section>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-0.5">
      <dt className="t-label">{label}</dt>
      <dd className="text-sm text-ink">{children}</dd>
    </div>
  );
}
