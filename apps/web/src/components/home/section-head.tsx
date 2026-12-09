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
        <h2 className="font-display text-[2rem] leading-[0.92] tracking-[-0.03em] sm:text-5xl lg:text-6xl">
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
  tone?: "muted" | "bone" | "accent";
}) {
  const tones = { muted: "text-muted", bone: "text-bone/70", accent: "text-accent" };
  return (
    <p className={cn("eyebrow flex items-center gap-3", tones[tone], className)}>
      <span className="h-px w-6 bg-current" aria-hidden />
      {children}
    </p>
  );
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
  tone?: "ink" | "bone";
  external?: boolean;
  className?: string;
}) {
  const classes = cn(
    "group inline-flex min-h-11 w-fit shrink-0 items-center gap-1.5 self-start border-b pb-0.5 text-xs uppercase tracking-[0.1em] transition-colors duration-300",
    tone === "ink" ? "border-ink hover:border-muted hover:text-muted" : "border-bone/60 text-bone hover:border-bone",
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
