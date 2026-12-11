import type { ReactNode } from "react";
import { ArrowLeft, ShieldAlert } from "lucide-react";

import { CustomerAddresses } from "@/components/customers/customer-addresses";
import { CustomerOrders } from "@/components/customers/customer-orders";
import { CustomerProfile } from "@/components/customers/customer-profile";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { ButtonLink } from "@/components/ui/button";
import { errorMessage } from "@/lib/api";
import { serverFetch, serverList } from "@/lib/api.server";
import { requireSession } from "@/lib/auth";
import { hasPermission } from "@/lib/permissions";
import {
  customerDisplayName,
  type Customer,
} from "@/app/(dashboard)/customers/_lib/customer";
import type { Order } from "@/app/(dashboard)/orders/_lib/order";

/** Хэрэглэгчийн дэлгэрэнгүй. Эрх: `customer.list` (унших). */
export default async function CustomerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await requireSession();
  const { id } = await params;

  if (!hasPermission(session.permissions, "customer.list")) {
    return (
      <DetailShell title="Customers">
        <EmptyState
          icon={ShieldAlert}
          title="No permission to view this page"
          description="Ask your system administrator for permission to view customers."
        />
      </DetailShell>
    );
  }

  let customer: Customer;
  try {
    const response = await serverFetch<Customer>(`/core/customer/${id}`);
    customer = response.data;
  } catch (cause) {
    return (
      <DetailShell title="Customers">
        <EmptyState
          title="Customer not found"
          description={errorMessage(cause)}
        />
      </DetailShell>
    );
  }

  const orders = hasPermission(session.permissions, "order.list")
    ? await loadOrders(id)
    : { rows: [] as Order[], count: 0, error: null };

  return (
    <>
      <PageHeader
        title={customerDisplayName(customer)}
        description={customer.email}
        actions={
          <ButtonLink href="/customers" variant="secondary" size="sm">
            <ArrowLeft className="size-3.5" aria-hidden />
            Back to list
          </ButtonLink>
        }
      />

      <div className="grid gap-3 lg:grid-cols-3">
        <div className="space-y-3 lg:col-span-2">
          <CustomerProfile
            customer={customer}
            canUpdate={hasPermission(session.permissions, "customer.update")}
          />
          <CustomerOrders
            orders={orders.rows}
            count={orders.count}
            error={orders.error}
          />
        </div>
        <CustomerAddresses addresses={customer.addresses ?? []} />
      </div>
    </>
  );
}

/** Сүүлийн 20 захиалга — `customerId`-аар шүүнэ. */
async function loadOrders(customerId: string) {
  try {
    const result = await serverList<Order>("order", {
      filter: [{ fieldName: "customerId", operation: "=", value: customerId }],
      pageNo: 1,
      pageSize: 20,
      sort: { fieldName: "createdAt", sortType: "desc" },
    });
    return { rows: result.rows, count: result.count, error: null };
  } catch (cause) {
    return { rows: [] as Order[], count: 0, error: errorMessage(cause) };
  }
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
          <ButtonLink href="/customers" variant="secondary" size="sm">
            <ArrowLeft className="size-3.5" aria-hidden />
            Back to list
          </ButtonLink>
        }
      />
      <div className="panel">{children}</div>
    </>
  );
}
