import { cn } from "@/lib/cn";

function Shimmer({ className }: { className?: string }) {
  return <div aria-hidden className={cn("animate-pulse bg-line/60", className)} />;
}

/** ResultsGrid-тэй ижил зай — skeleton солигдоход сүлжээ үсрэхгүй */
const GRID_GAP = "gap-x-3 gap-y-8 md:gap-x-6 md:gap-y-12";

/**
 * Нэг барааны хайрцагны skeleton — ProductCard-ын бүтэцтэй мөр мөрөөрөө таарна:
 * зураг 3/4 → нэр (text-sm) → дэд гарчиг (text-xs) → үнэ + өнгөний цэгүүд.
 */
export function ProductCardSkeleton() {
  return (
    <div>
      <Shimmer className="aspect-[3/4] w-full" />
      <div className="mt-3 flex flex-col gap-1">
        <Shimmer className="my-0.5 h-4 w-3/4" />
        <Shimmer className="my-0.5 h-3 w-1/2" />
        <div className="mt-0.5 flex items-center justify-between">
          <Shimmer className="my-0.5 h-4 w-20" />
          <div className="flex gap-1">
            <Shimmer className="size-2.5 rounded-full" />
            <Shimmer className="size-2.5 rounded-full" />
            <Shimmer className="size-2.5 rounded-full" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div
      role="status"
      aria-label="Loading products"
      className={cn("grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4", GRID_GAP)}
    >
      {Array.from({ length: count }, (_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  );
}

/** FilterPanel-ийн мөр хэлбэрийн сонголтын skeleton (тэмдэг + шошго) */
function RowShimmer({ count, label }: { count: number; label: string }) {
  return (
    <div className="border-t border-line py-6 first:border-t-0 first:pt-0">
      <Shimmer className={cn("mb-4 h-3", label)} />
      <div className="flex flex-col">
        {Array.from({ length: count }, (_, i) => (
          <div key={i} className="flex min-h-11 items-center gap-3">
            <Shimmer className="size-4" />
            <Shimmer className="h-3.5 w-24" />
          </div>
        ))}
      </div>
    </div>
  );
}

/** Ангиллын хуудасны Suspense fallback — хажуугийн багана + дээд мөр + сүлжээ */
export function CollectionResultsSkeleton() {
  return (
    <div className="lg:grid lg:grid-cols-[13rem_1fr] lg:gap-12 xl:grid-cols-[15rem_1fr] xl:gap-16">
      <aside className="hidden lg:block" aria-hidden>
        <RowShimmer count={6} label="w-10" />
        <div className="border-t border-line py-6">
          <Shimmer className="mb-4 h-3 w-14" />
          <div className="flex flex-wrap gap-2">
            {Array.from({ length: 6 }, (_, i) => (
              <Shimmer key={i} className="size-11" />
            ))}
          </div>
        </div>
        <RowShimmer count={4} label="w-8" />
      </aside>

      <div>
        <div className="flex min-h-11 items-center justify-between border-b border-line pb-4">
          <div className="flex items-center gap-4">
            <Shimmer className="h-11 w-28 lg:hidden" />
            <Shimmer className="h-4 w-16" />
          </div>
          <Shimmer className="h-11 w-32 lg:h-10" />
        </div>
        <div className="mt-8">
          <ProductGridSkeleton />
        </div>
      </div>
    </div>
  );
}
