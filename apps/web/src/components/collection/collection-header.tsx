import Link from "next/link";

interface Crumb {
  label: string;
  href?: string;
}

export function Breadcrumb({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex flex-wrap items-center gap-2 text-xs text-muted">
        {items.map((item, i) => {
          const last = i === items.length - 1;
          return (
            <li key={`${item.label}-${i}`} className="flex min-w-0 items-center gap-2">
              {i > 0 && <span aria-hidden>/</span>}
              {item.href && !last ? (
                <Link href={item.href} className="transition-colors duration-300 hover:text-ink">
                  {item.label}
                </Link>
              ) : (
                <span aria-current={last ? "page" : undefined} className="truncate text-ink">
                  {item.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/**
 * Ангилал болон хайлтын хуудасны статик толгой — шүүлтүүрээс хамаарахгүй.
 * Editorial: том display гарчиг, доор нь нарийн тайлбар, баруун доор тоо.
 */
export function CollectionHeader({
  crumbs,
  eyebrow,
  title,
  description,
  meta,
}: {
  crumbs: Crumb[];
  eyebrow?: string;
  title: string;
  description?: string;
  /** Ж. "24 бараа" */
  meta?: string;
}) {
  return (
    <header className="container-page pt-5 md:pt-8">
      <Breadcrumb items={crumbs} />
      <div className="mt-10 border-b border-line pb-8 md:mt-16 md:pb-10">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between md:gap-12">
          <div className="max-w-2xl">
            {eyebrow && <p className="eyebrow mb-4 text-muted">{eyebrow}</p>}
            <h1 className="font-display text-[2.75rem] font-bold leading-[0.95] tracking-tight text-balance md:text-7xl">
              {title}
            </h1>
            {description && (
              <p className="mt-5 max-w-xl text-sm leading-relaxed text-muted md:text-base">{description}</p>
            )}
          </div>
          {meta && <p className="eyebrow shrink-0 text-muted tabular-nums md:pb-1">{meta}</p>}
        </div>
      </div>
    </header>
  );
}
