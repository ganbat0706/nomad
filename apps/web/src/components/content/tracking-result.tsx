import { Check } from "lucide-react";
import { cn } from "@/lib/cn";
import { formatPrice } from "@/lib/format";

export const trackingSteps = ["Received", "Preparing", "Shipped", "Delivered"] as const;

export interface TrackingOrder {
  number: string;
  placedAt: string;
  /** 0-с эхэлсэн индекс — trackingSteps дотор одоо байгаа алхам */
  step: number;
  carrier: string;
  estimate: string;
  items: { name: string; variant: string; qty: number; price: number }[];
}

export function TrackingResult({ order }: { order: TrackingOrder }) {
  return (
    <section aria-labelledby="tracking-result-title" className="border border-line bg-ivory">
      <div className="flex flex-col gap-4 border-b border-line p-6 sm:flex-row sm:items-end sm:justify-between md:p-8">
        <div>
          <p className="eyebrow text-muted">Order</p>
          <h2 id="tracking-result-title" className="mt-1 font-display text-2xl font-bold tracking-tight">
            #{order.number}
          </h2>
        </div>
        <dl className="grid grid-cols-2 gap-x-8 gap-y-1 text-sm sm:text-right">
          <dt className="text-muted">Placed</dt>
          <dd>{order.placedAt}</dd>
          <dt className="text-muted">Carrier</dt>
          <dd>{order.carrier}</dd>
          <dt className="text-muted">Estimated delivery</dt>
          <dd>{order.estimate}</dd>
        </dl>
      </div>

      {/* Явцын мөр */}
      <ol className="grid grid-cols-4 gap-2 border-b border-line p-6 md:p-8" aria-label="Order progress">
        {trackingSteps.map((label, i) => {
          const done = i < order.step;
          const current = i === order.step;
          return (
            <li key={label} className="flex flex-col gap-3" aria-current={current ? "step" : undefined}>
              <div className="flex items-center gap-2">
                <span
                  className={cn(
                    "flex size-6 shrink-0 items-center justify-center border text-[10px] font-semibold",
                    done && "border-ink bg-ink text-ivory",
                    current && "border-ink bg-ivory text-ink ring-2 ring-ink ring-offset-2 ring-offset-ivory",
                    !done && !current && "border-line-strong text-muted",
                  )}
                >
                  {done ? <Check aria-hidden className="size-3.5" /> : i + 1}
                </span>
                {i < trackingSteps.length - 1 ? (
                  <span aria-hidden className={cn("h-px flex-1", done ? "bg-ink" : "bg-line")} />
                ) : null}
              </div>
              <span
                className={cn(
                  "text-[11px] leading-tight sm:text-xs",
                  current ? "font-semibold text-ink" : "text-muted",
                )}
              >
                {label}
              </span>
            </li>
          );
        })}
      </ol>

      <ul className="divide-y divide-line px-6 md:px-8">
        {order.items.map((item) => (
          <li key={`${item.name}-${item.variant}`} className="flex items-start justify-between gap-4 py-4 text-sm">
            <div>
              <p className="font-medium">{item.name}</p>
              <p className="mt-0.5 text-muted">
                {item.variant} · ×{item.qty}
              </p>
            </div>
            <span className="tabular-nums">{formatPrice(item.price * item.qty)}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
