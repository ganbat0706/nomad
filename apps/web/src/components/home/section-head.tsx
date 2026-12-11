import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/cn";

/**
 * Хэсгийн нэгдсэн толгой. Eyebrow-ийн өмнөх богино шугам, гарчгийн хажуугийн
 * тоо (хэдэн бараа) — бүх блок нэг гэр бүл шиг харагдах жижиг дохионууд.
 */
export function SectionHead({
  eyebrow,
  title,
  count,
  href,
  linkLabel = "View all",
  aside,
  className,
}: {
  eyebrow?: string;
  title: string;
  /** Гарчгийн хажууд жижгээр — "08" гэх мэт */
  count?: number;
  href?: string;
  linkLabel?: string;
  /** Холбоосын мөрөнд баруун талд — ж: эгнээний сум товчнууд */
  aside?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between sm:gap-8", className)}>
      <div className="min-w-0">
        {eyebrow && <Eyebrow className="mb-4">{eyebrow}</Eyebrow>}
        <h2 className="h text-[1.875rem] sm:text-4xl lg:text-5xl">
          {title}
          {count !== undefined && (
            <sup className="ml-2 align-top font-sans text-xs font-medium tracking-[0.1em] text-muted sm:text-sm">
              {String(count).padStart(2, "0")}
            </sup>
          )}
        </h2>
      </div>
      {(href || aside) && (
        <div className="flex items-end justify-between gap-6 sm:justify-end">
          {href && <InlineLink href={href}>{linkLabel}</InlineLink>}
          {aside}
        </div>
      )}
    </div>
  );
}

/** Шугамтай eyebrow — хэсгийн толгой, lookbook, brand story бүгд үүнийг ашиглана */
export function Eyebrow({
  children,
  className,
  tone = "muted",
}: {
  children: React.ReactNode;
  className?: string;
  tone?: "muted" | "ivory" | "red";
}) {
  // Brandbook: хэсгийн шошгоны өмнө 24×4px улаан зураас (.kick)
  const tones = { muted: "text-ink", ivory: "text-ivory", red: "text-red" };
  return <p className={cn("kick", tones[tone], className)}>{children}</p>;
}

/** Доогуур зураастай текст холбоос — "Бүгдийг үзэх", "Instagram дээр дагах" */
export function InlineLink({
  href,
  children,
  tone = "ink",
  external = false,
  className,
}: {
  href: string;
  children: React.ReactNode;
  tone?: "ink" | "ivory";
  external?: boolean;
  className?: string;
}) {
  const classes = cn(
    "group inline-flex min-h-11 w-fit shrink-0 items-center gap-1.5 self-start border-b-2 pb-0.5 text-sm font-semibold transition-colors duration-300",
    tone === "ink" ? "border-red hover:text-red" : "border-red text-ivory hover:text-blush",
    className,
  );
  const inner = (
    <>
      {children}
      <ArrowUpRight className="size-3.5 transition-transform duration-500 ease-[var(--ease-out-soft)] group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
    </>
  );
  if (external) {
    return (
      <a href={href} target="_blank" rel="noreferrer noopener" className={classes}>
        {inner}
      </a>
    );
  }
  return (
    <Link href={href} className={classes}>
      {inner}
    </Link>
  );
}
