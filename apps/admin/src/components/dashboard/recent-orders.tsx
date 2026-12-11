import Link from "next/link";
import { ShoppingCart } from "lucide-react";

import { EmptyState } from "@/components/empty-state";
import { StatusBadge } from "@/components/status-badge";
import { ButtonLink } from "@/components/ui/button";
import { formatDateTime, formatPrice } from "@/lib/format";

import { DashboardSection } from "./dashboard-section";
import type { DashboardRecentOrder } from "./types";

/**
 * Сүүлийн 10 захиалга. Мөр бүр `/orders/<id>` руу холбогдоно — дугаарын
 * нүдэн дэх холбоос бүтэн мөрийг бүрхдэг (мөр нь `relative`).
 */
export function RecentOrders({
  orders,
  className,
}: {
  orders: DashboardRecentOrder[];
  className?: string;
}) {
  return (
    <DashboardSection
      title="Сүүлийн захиалгууд"
      meta={orders.length > 0 ? `${orders.length} мөр` : undefined}
      href="/orders"
      className={className}
    >
      {orders.length === 0 ? (
        <EmptyState
          icon={ShoppingCart}
          title="Захиалга хараахан алга"
          description="Дэлгүүрт захиалга өгөгдмөгц энд шууд харагдана. Эхлээд барааныхаа үлдэгдэл, үнийг шалгаарай."
          className="py-10"
          action={
            <ButtonLink href="/products" variant="secondary" size="sm">
              Бараа руу очих
            </ButtonLink>
          }
        />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <caption className="sr-only">Сүүлд ирсэн захиалгуудын жагсаалт</caption>
            <thead>
              <tr className="border-b border-line">
                <th scope="col" className="t-label px-4 py-2.5 text-left">
                  Дугаар
                </th>
                <th scope="col" className="t-label hidden px-4 py-2.5 text-left sm:table-cell">
                  Огноо
                </th>
                <th scope="col" className="t-label px-4 py-2.5 text-left">
                  Төлөв
                </th>
                <th scope="col" className="t-label hidden px-4 py-2.5 text-left md:table-cell">
                  Төлбөр
                </th>
                <th scope="col" className="t-label px-4 py-2.5 text-right">
                  Дүн
                </th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr
                  key={order.id}
                  className="relative border-b border-line-soft transition-colors last:border-0 hover:bg-canvas/60"
                >
                  <td className="px-4 py-2 align-middle">
                    <Link
                      href={`/orders/${order.id}`}
                      className="font-medium text-ink after:absolute after:inset-0 after:content-['']"
                    >
                      {order.orderNumber}
                    </Link>
                    <span className="block text-xs text-muted sm:hidden">
                      {formatDateTime(order.createdAt)}
                    </span>
                  </td>
                  <td className="hidden whitespace-nowrap px-4 py-2 align-middle text-muted tabular-nums sm:table-cell">
                    {formatDateTime(order.createdAt)}
                  </td>
                  <td className="px-4 py-2 align-middle">
                    <StatusBadge status={order.status} />
                  </td>
                  <td className="hidden px-4 py-2 align-middle md:table-cell">
                    <StatusBadge status={order.paymentStatus} />
                  </td>
                  <td className="whitespace-nowrap px-4 py-2 text-right align-middle font-medium tabular-nums text-ink">
                    {formatPrice(order.grandTotal)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </DashboardSection>
  );
}
