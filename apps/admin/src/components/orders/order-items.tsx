/* eslint-disable @next/next/no-img-element */
import { EmptyState } from "@/components/empty-state";
import { formatPrice } from "@/lib/format";
import type { Order, OrderItem } from "@/app/(dashboard)/orders/_lib/order";

/**
 * Захиалгын барааны мөрүүд. Нэр, сонголт, зураг нь захиалга өгөх үеийн
 * хувилбар (snapshot) тул бараа нь өөрчлөгдсөн ч энд хэвээрээ харагдана.
 */
export function OrderItems({ order }: { order: Order }) {
  const items = order.items ?? [];

  return (
    <section className="panel overflow-hidden" aria-label="Захиалгын бараа">
      <h2 className="border-b border-line px-4 py-3 text-sm font-semibold text-ink">
        Бараа ({items.length})
      </h2>

      {items.length === 0 ? (
        <EmptyState
          title="Барааны мөр алга"
          description="Энэ захиалгад бүртгэгдсэн бараа олдсонгүй."
        />
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="border-b border-line bg-canvas/60">
                  <th scope="col" className="t-label px-4 py-2.5 text-left">
                    Бараа
                  </th>
                  <th scope="col" className="t-label px-3 py-2.5 text-right">
                    Тоо
                  </th>
                  <th scope="col" className="t-label px-3 py-2.5 text-right">
                    Нэгж үнэ
                  </th>
                  <th scope="col" className="t-label px-4 py-2.5 text-right">
                    Дүн
                  </th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <ItemRow key={item.id} item={item} />
                ))}
              </tbody>
            </table>
          </div>
          <OrderTotals order={order} />
        </>
      )}
    </section>
  );
}

function ItemRow({ item }: { item: OrderItem }) {
  return (
    <tr className="border-b border-line last:border-0 align-top">
      <td className="px-4 py-3">
        <div className="flex gap-3">
          <span className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-md border border-line bg-canvas">
            {item.imageSnapshot ? (
              <img
                src={item.imageSnapshot}
                alt=""
                className="size-full object-cover"
                loading="lazy"
              />
            ) : (
              <span className="text-[10px] text-muted">Зураггүй</span>
            )}
          </span>
          <div className="min-w-0 space-y-0.5">
            <p className="font-medium text-ink">{item.nameSnapshot || "—"}</p>
            {item.optionSnapshot ? (
              <p className="text-xs text-muted">{item.optionSnapshot}</p>
            ) : null}
            {item.sku ? (
              <p className="font-mono text-[11px] text-muted">SKU: {item.sku}</p>
            ) : null}
          </div>
        </div>
      </td>
      <td className="whitespace-nowrap px-3 py-3 text-right text-ink">
        {item.quantity} ш
      </td>
      <td className="whitespace-nowrap px-3 py-3 text-right text-muted">
        {formatPrice(item.unitPrice)}
      </td>
      <td className="whitespace-nowrap px-4 py-3 text-right font-medium text-ink">
        {formatPrice(item.lineTotal)}
      </td>
    </tr>
  );
}

/** Нийлбэр, хөнгөлөлт, хүргэлт, нийт дүн. */
function OrderTotals({ order }: { order: Order }) {
  return (
    <dl className="space-y-1.5 border-t border-line px-4 py-3 text-sm">
      <TotalRow label="Барааны дүн" value={formatPrice(order.subtotal)} />
      {order.discountTotal > 0 ? (
        <TotalRow
          label={
            order.couponCode ? `Хөнгөлөлт (${order.couponCode})` : "Хөнгөлөлт"
          }
          value={`−${formatPrice(order.discountTotal)}`}
        />
      ) : null}
      <TotalRow label="Хүргэлт" value={formatPrice(order.shippingTotal)} />
      <div className="flex items-center justify-between border-t border-line pt-2">
        <dt className="font-semibold text-ink">Нийт</dt>
        <dd className="text-base font-semibold text-ink">
          {formatPrice(order.grandTotal)}
        </dd>
      </div>
    </dl>
  );
}

function TotalRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <dt className="text-muted">{label}</dt>
      <dd className="text-ink">{value}</dd>
    </div>
  );
}
