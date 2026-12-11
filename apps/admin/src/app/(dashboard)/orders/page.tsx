import { PermissionDenied } from "@/components/permission-denied";
import { OrderList } from "@/components/orders/order-list";
import { PageHeader } from "@/components/page-header";
import { errorMessage } from "@/lib/api";
import { serverList } from "@/lib/api.server";
import { requireSession } from "@/lib/auth";
import { hasPermission } from "@/lib/permissions";
import type { Order } from "@/app/(dashboard)/orders/_lib/order";
import {
  orderFilter,
  parseOrderQuery,
  type SearchParamsInput,
} from "@/app/(dashboard)/orders/_lib/order-query";

export const metadata = {
  title: "Захиалга · NOMAD админ",
};

/** Захиалгын жагсаалт. Эрх: `order.list`. Шүүлт URL-д хадгалагдана. */
export default async function OrdersPage({
  searchParams,
}: {
  searchParams: Promise<SearchParamsInput>;
}) {
  const session = await requireSession();

  if (!hasPermission(session.permissions, "order.list")) {
    return (
      <PermissionDenied
        title="Захиалга"
        description="Захиалгын жагсаалт үзэх эрх танд олгогдоогүй байна. Системийн админд хандана уу."
      />
    );
  }

  const query = parseOrderQuery(await searchParams);

  let rows: Order[] = [];
  let count = 0;
  let error: string | null = null;
  try {
    const result = await serverList<Order>("order", {
      filter: orderFilter(query),
      pageNo: query.pageNo,
      pageSize: query.pageSize,
      sort: query.sort,
    });
    rows = result.rows;
    count = result.count;
  } catch (cause) {
    error = errorMessage(cause);
  }

  return (
    <>
      <PageHeader
        title="Захиалга"
        description="Дэлгүүрт өгөгдсөн захиалгуудыг төлөвөөр нь хянана."
      />
      <OrderList query={query} rows={rows} count={count} error={error} />
    </>
  );
}
