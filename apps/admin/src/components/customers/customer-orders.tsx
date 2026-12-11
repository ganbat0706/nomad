import Link from "next/link";

import { StatusBadge } from "@/components/status-badge";
import { formatDateTime, formatNumber, formatPrice } from "@/lib/format";
import { totalQuantity, type Order } from "@/app/(dashboard)/orders/_lib/order";

/**
 * Хэрэглэгчийн захиалгын түүх. `POST /core/order/list`-ийг `customerId`
 * шүүлтээр ачаална (жагсаалтыг хуудасны server component бэлдэнэ).
 */
export function CustomerOrders({
  orders,
  count,
  error,
}: {
  orders: Order[];
  count: number;
  error?: string | null;
}) {
  return (
    <section className="panel overflow-hidden" aria-label="Order history">
      <h2 className="border-b border-line px-4 py-3 text-sm font-semibold text-ink">
        Order history {count > 0 ? `(${formatNumber(count)})` : ""}
      </h2>

      {error ? (
        <p className="px-4 py-6 text-center text-sm text-accent">{error}</p>
      ) : orders.length === 0 ? (
        <div className="px-4 py-10 text-center">
          <p className="text-sm font-medium text-ink">No orders</p>
          <p className="mt-1 text-sm text-muted">
            Orders placed by this customer appear here.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="border-b border-line bg-canvas/60">
                <th scope="col" className="t-label px-4 py-2.5 text-left">
                  Number
                </th>
                <th scope="col" className="t-label px-3 py-2.5 text-left">
                  Date
                </th>
                <th scope="col" className="t-label px-3 py-2.5 text-right">
                  Product
                </th>
                <th scope="col" className="t-label px-3 py-2.5 text-right">
                  Amount
                </th>
                <th scope="col" className="t-label px-4 py-2.5 text-left">
                  Status
                </th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id} className="border-b border-line last:border-0">
                  <td className="px-4 py-2.5">
                    <Link
                      href={`/orders/${order.id}`}
                      className="font-medium text-ink underline underline-offset-2 hover:text-accent"
                    >
                      {order.orderNumber}
                    </Link>
                  </td>
                  <td className="whitespace-nowrap px-3 py-2.5 text-muted">
                    {formatDateTime(order.createdAt)}
                  </td>
                  <td className="px-3 py-2.5 text-right text-muted">
                    {totalQuantity(order.items)} pcs
                  </td>
                  <td className="whitespace-nowrap px-3 py-2.5 text-right font-medium text-ink">
                    {formatPrice(order.grandTotal)}
                  </td>
                  <td className="px-4 py-2.5">
                    <StatusBadge status={order.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
