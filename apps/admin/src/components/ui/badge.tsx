import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

export type BadgeTone = "neutral" | "success" | "warning" | "danger" | "info";

const tones: Record<BadgeTone, string> = {
  neutral: "bg-canvas text-ink-soft border-line-strong",
  success: "bg-success-soft text-success border-success/25",
  warning: "bg-warning-soft text-warning border-warning/25",
  danger: "bg-accent-soft text-accent border-accent/25",
  info: "bg-info-soft text-info border-info/25",
};

/** Цэгэн хувилбар: чип нь төвийг сахисан, утгыг зөвхөн цэгийн өнгө дамжуулна */
const dotTones: Record<BadgeTone, string> = {
  neutral: "bg-muted-soft",
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-accent",
  info: "bg-info",
};

export function Badge({
  children,
  tone = "neutral",
  dot = false,
  className,
}: {
  children: ReactNode;
  tone?: BadgeTone;
  /** Төлөв заахад — дүүргэсэн өнгөт чип нягт хүснэгтэд чимээ ихтэй тул
      чипийг төвийг сахисан болгож, утгыг жижиг цэгээр дамжуулна. */
  dot?: boolean;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex max-w-full items-center gap-1.5 truncate border",
        "px-2 py-0.5 text-[11px] font-medium leading-4",
        dot
          ? "rounded-[var(--radius-control)] border-line bg-surface text-ink-soft"
          : cn("rounded-full", tones[tone]),
        className,
      )}
    >
      {dot ? (
        <span
          aria-hidden
          className={cn("size-1.5 shrink-0 rounded-full", dotTones[tone])}
        />
      ) : null}
      {children}
    </span>
  );
}
