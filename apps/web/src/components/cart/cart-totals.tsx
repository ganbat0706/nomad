import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/cn";

/**
 * Дүн / хүргэлт / нийт мөрүүд. Хажуугийн цонх, /cart, /checkout гурвуулаа
 * ашиглана — нэг газар засвал бүгдэд тусна.
 */
export function CartTotals({
  subtotal,
  shipping,
  total,
  shippingLabel,
  className,
}: {
  subtotal: number;
  shipping: number;
  total: number;
  /** Хүргэлтийн мөрөнд тоо биш текст харуулах бол (жишээ нь "Calculated at checkout") */
  shippingLabel?: string;
  className?: string;
}) {
  return (
    <dl className={cn("space-y-2 text-sm", className)}>
      <div className="flex justify-between">
        <dt className="text-muted">Subtotal</dt>
        <dd className="tabular-nums">{formatPrice(subtotal)}</dd>
      </div>
      <div className="flex justify-between">
        <dt className="text-muted">Shipping</dt>
        <dd className={cn("tabular-nums", shipping === 0 && !shippingLabel && "text-success")}>
          {shippingLabel ?? (shipping === 0 ? "Free" : formatPrice(shipping))}
        </dd>
      </div>
      <div className="flex justify-between border-t border-line pt-3 text-base font-medium">
        <dt>Total</dt>
        <dd className="tabular-nums">{formatPrice(total)}</dd>
      </div>
    </dl>
  );
}

/** Ачаалж буй үеийн саарал мөрүүд — SSR ба localStorage зөрчилдөхөөс сэргийлнэ */
export function CartLinesSkeleton({ rows = 2, wide = false }: { rows?: number; wide?: boolean }) {
  return (
    <ul className="animate-pulse divide-y divide-line" aria-hidden>
      {Array.from({ length: rows }).map((_, i) => (
        <li key={i} className={cn("flex gap-4", wide ? "py-6" : "py-4")}>
          <div className={cn("aspect-[3/4] shrink-0 bg-line/60", wide ? "w-24 md:w-32" : "w-20")} />
          <div className="flex-1 space-y-2 pt-1">
            <div className="h-3.5 w-2/3 bg-line/60" />
            <div className="h-3 w-1/3 bg-line/60" />
            <div className="mt-6 h-9 w-28 bg-line/60" />
          </div>
        </li>
      ))}
    </ul>
  );
}
