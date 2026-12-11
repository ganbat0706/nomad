"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { ShoppingCart } from "lucide-react";

import { DataTable } from "@/components/data-table";
import { orderColumns } from "@/components/orders/order-columns";
import { OrderListFilters } from "@/components/orders/order-list-filters";
import type { Sort } from "@/lib/types";
import type { Order } from "@/app/(dashboard)/orders/_lib/order";
import {
  ORDER_SORTABLE_FIELDS,
  orderEmptyDescription,
  orderEmptyTitle,
  orderQueryToSearch,
  type OrderQuery,
} from "@/app/(dashboard)/orders/_lib/order-query";

/**
 * Захиалгын жагсаалт. Өгөгдлийг server component ачаалдаг тул энд зөвхөн
 * шүүлтийг URL-д бичиж, шилжилтийн хүлээлтийг (`isPending`) харуулна.
 */
export function OrderList({
  query,
  rows,
  count,
  error,
}: {
  query: OrderQuery;
  rows: Order[];
  count: number;
  error: string | null;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function apply(next: Partial<OrderQuery>) {
    const merged: OrderQuery = { ...query, ...next };
    startTransition(() => {
      router.replace(`/orders${orderQueryToSearch(merged)}`, { scroll: false });
    });
  }

  return (
    <DataTable<Order>
      filters={
        <OrderListFilters
          status={query.status}
          onStatusChange={(status) => apply({ status, pageNo: 1 })}
          dateFrom={query.dateFrom}
          dateTo={query.dateTo}
          onDateChange={(dateFrom, dateTo) => apply({ dateFrom, dateTo, pageNo: 1 })}
          disabled={pending}
        />
      }
      columns={orderColumns}
      rows={rows}
      count={count}
      pageNo={query.pageNo}
      pageSize={query.pageSize}
      onPageChange={(pageNo) => apply({ pageNo })}
      onPageSizeChange={(pageSize) => apply({ pageSize, pageNo: 1 })}
      sortableFields={ORDER_SORTABLE_FIELDS}
      sort={query.sort}
      onSortChange={(sort: Sort) => apply({ sort, pageNo: 1 })}
      search={query.search}
      onSearchChange={(value) => apply({ search: value.trim(), pageNo: 1 })}
      searchPlaceholder="Захиалгын дугаараар хайх..."
      numericFields={["itemCount", "grandTotal"]}
      loading={pending}
      error={error}
      onRetry={() => startTransition(() => router.refresh())}
      emptyTitle={orderEmptyTitle(query)}
      emptyDescription={orderEmptyDescription(query)}
      emptyIcon={ShoppingCart}
      getRowId={(row) => row.id}
      onRowClick={(row) => router.push(`/orders/${row.id}`)}
    />
  );
}
