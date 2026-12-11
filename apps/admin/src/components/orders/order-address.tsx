import { addressLine, type Order } from "@/app/(dashboard)/orders/_lib/order";

/**
 * Хүргэлтийн хаяг. Захиалгын өөрийнх нь snapshot талбаруудаас уншина —
 * хэрэглэгч хаягийн дэвтрээ зассан ч энэ захиалга хэвээрээ үлдэнэ.
 */
export function OrderAddress({ order }: { order: Order }) {
  const region = addressLine([order.province, order.district, order.khoroo]);

  return (
    <section className="panel p-4" aria-label="Хүргэлтийн хаяг">
      <h2 className="text-sm font-semibold text-ink">Хүргэлтийн хаяг</h2>
      <dl className="mt-3 space-y-2 text-sm">
        <Row label="Хүлээн авагч" value={order.receiverName || "—"} />
        <Row label="Утас" value={order.receiverPhone || "—"} />
        <Row label="Байршил" value={region || "—"} />
        <Row label="Дэлгэрэнгүй" value={order.addressDetail || "—"} />
        <Row label="И-мэйл" value={order.customerEmail || "—"} />
      </dl>
    </section>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-3">
      <dt className="w-32 shrink-0 text-xs text-muted">{label}</dt>
      <dd className="break-words text-ink">{value}</dd>
    </div>
  );
}
