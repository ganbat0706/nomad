import { formatDateTime } from "@/lib/format";
import {
  orderStatusLabel,
  type OrderStatusHistory,
} from "@/app/(dashboard)/orders/_lib/order";

/** Төлөвийн түүх — хэн, хэзээ, юунаас юу болгосон, тэмдэглэлтэй нь. */
export function OrderHistory({ history }: { history: OrderStatusHistory[] }) {
  return (
    <section className="panel p-4" aria-label="Төлөвийн түүх">
      <h2 className="text-sm font-semibold text-ink">Төлөвийн түүх</h2>

      {history.length === 0 ? (
        <p className="mt-3 text-sm text-muted">
          Төлөв өөрчлөгдөхөд түүх энд бичигдэнэ.
        </p>
      ) : (
        <ol className="mt-3 space-y-0">
          {history.map((entry, index) => (
            <li key={entry.id} className="relative flex gap-3 pb-4 last:pb-0">
              <span className="relative flex flex-col items-center">
                <span className="mt-1.5 size-2 shrink-0 rounded-full bg-ink" />
                {index < history.length - 1 ? (
                  <span className="mt-1 w-px flex-1 bg-line" />
                ) : null}
              </span>
              <div className="min-w-0 space-y-0.5 pb-1">
                <p className="text-sm text-ink">
                  {entry.fromStatus ? (
                    <>
                      <span className="text-muted">
                        {orderStatusLabel(entry.fromStatus)}
                      </span>
                      <span className="mx-1.5 text-muted">→</span>
                    </>
                  ) : null}
                  <span className="font-medium">
                    {orderStatusLabel(entry.toStatus)}
                  </span>
                </p>
                <p className="text-xs text-muted">
                  {formatDateTime(entry.createdAt)}
                  {entry.actor ? ` · ${actorLabel(entry.actor)}` : ""}
                </p>
                {entry.note ? (
                  <p className="text-xs text-ink-soft">{entry.note}</p>
                ) : null}
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

/** Backend-ийн actor: ажилтны и-мэйл, "customer" эсвэл "qpay". */
function actorLabel(actor: string): string {
  if (actor === "customer") return "Хэрэглэгч";
  if (actor === "qpay") return "QPay (автомат)";
  if (actor === "system") return "Систем";
  return actor;
}
