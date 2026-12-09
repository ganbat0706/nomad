import { Check } from "lucide-react";
import { formatPrice } from "@/lib/format";
import { site } from "@/lib/site";
import { cn } from "@/lib/cn";

/**
 * Үнэгүй хүргэлтийн босгод хэр ойртсоныг харуулах зурвас.
 * Хажуугийн цонх болон /cart хуудас хоёулаа ашиглана — тоонуудаа `useCart()`-оос
 * авч props-оор дамжуулна, тиймээс энэ компонент өөрөө client байх шаардлагагүй.
 */
export function FreeShippingBar({
  remaining,
  className,
}: {
  remaining: number;
  className?: string;
}) {
  const threshold = site.freeShippingAbove;
  const progress = Math.min(100, Math.round(((threshold - remaining) / threshold) * 100));
  const reached = remaining <= 0;

  return (
    <div className={cn("text-xs", className)}>
      <p
        className={cn("flex items-center gap-1.5", reached ? "text-success" : "text-ink")}
        aria-live="polite"
      >
        {reached ? (
          <>
            <Check className="size-3.5" aria-hidden />
            Free shipping unlocked
          </>
        ) : (
          <>
            <span className="font-medium">{formatPrice(remaining)}</span> away from free shipping
          </>
        )}
      </p>
      <div
        className="mt-2 h-px w-full bg-line"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progress}
        aria-label="Free shipping progress"
      >
        <div
          className={cn(
            "h-full transition-[width] duration-500 ease-[var(--ease-out-soft)]",
            reached ? "bg-success" : "bg-ink",
          )}
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}
