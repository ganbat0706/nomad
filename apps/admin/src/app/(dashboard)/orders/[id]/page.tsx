import type { ReactNode } from "react";
import { ArrowLeft, ShieldAlert } from "lucide-react";

import { EmptyState } from "@/components/empty-state";
import { OrderAddress } from "@/components/orders/order-address";
import { OrderHistory } from "@/components/orders/order-history";
import { OrderItems } from "@/components/orders/order-items";
import { OrderPayments } from "@/components/orders/order-payments";
import { OrderPrintButton } from "@/components/orders/order-print-button";
import { OrderStatusActions } from "@/components/orders/order-status-actions";
import { OrderSummary } from "@/components/orders/order-summary";
import { PageHeader } from "@/components/page-header";
import { ButtonLink } from "@/components/ui/button";
import { errorMessage } from "@/lib/api";
import { serverFetch } from "@/lib/api.server";
import { requireSession } from "@/lib/auth";
import { formatDateTime } from "@/lib/format";
import { hasPermission } from "@/lib/permissions";
import type { Order } from "@/app/(dashboard)/orders/_lib/order";

/** Захиалгын дэлгэрэнгүй. Эрх: `order.list` (унших). */
export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await requireSession();
  const { id } = await params;

  if (!hasPermission(session.permissions, "order.list")) {
    return (
      <DetailShell title="Orders">
        <EmptyState
          icon={ShieldAlert}
          title="No permission to view this page"
          description="Ask your system administrator for permission to view orders."
        />
      </DetailShell>
    );
  }

  let order: Order;
  try {
    const response = await serverFetch<Order>(`/core/order/${id}`);
    order = response.data;
  } catch (cause) {
    return (
      <DetailShell title="Orders">
        <EmptyState
          title="Order not found"
          description={errorMessage(cause)}
        />
      </DetailShell>
    );
  }

  const canUpdate = hasPermission(session.permissions, "order.update");
  const canDelete = hasPermission(session.permissions, "order.delete");
  const canConfirmPayment = hasPermission(session.permissions, "payment.update");

  return (
    <>
      <PageHeader
        title={`Order ${order.orderNumber}`}
        description={`Created: ${formatDateTime(order.createdAt)}`}
        actions={
          <div className="flex items-center gap-2 print:hidden">
            <ButtonLink href="/orders" variant="secondary" size="sm">
              <ArrowLeft className="size-3.5" aria-hidden />
              Back to list
            </ButtonLink>
            <OrderPrintButton />
          </div>
        }
      />

      <div className="grid gap-3 lg:grid-cols-3">
        <div className="space-y-3 lg:col-span-2">
          <OrderSummary order={order} />
          <OrderItems order={order} />
          <OrderAddress order={order} />
        </div>
        <div className="space-y-3">
          <OrderStatusActions
            order={order}
            canUpdate={canUpdate}
            canDelete={canDelete}
          />
          <OrderPayments
            payments={order.payments ?? []}
            canConfirm={canConfirmPayment}
          />
          <OrderHistory history={order.statusHistory ?? []} />
        </div>
      </div>
    </>
  );
}

function DetailShell({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <>
      <PageHeader
        title={title}
        actions={
          <ButtonLink href="/orders" variant="secondary" size="sm">
            <ArrowLeft className="size-3.5" aria-hidden />
            Back to list
          </ButtonLink>
        }
      />
      <div className="panel">{children}</div>
    </>
  );
}
