import { Star } from "lucide-react";

import { cn } from "@/lib/cn";

/** Ratingг одоор харуулна. Дэлгэц уншигчид тоогоор нь хэлнэ. */
export function RatingStars({ rating, className }: { rating: number; className?: string }) {
  const value = Math.max(0, Math.min(5, Math.round(rating)));
  return (
    <span className={cn("inline-flex items-center gap-0.5", className)}>
      <span className="sr-only">{`${value} out of 5 stars`}</span>
      {[1, 2, 3, 4, 5].map((index) => (
        <Star
          key={index}
          aria-hidden
          className={cn(
            "size-3.5",
            index <= value ? "fill-warning text-warning" : "text-line-strong",
          )}
        />
      ))}
    </span>
  );
}
