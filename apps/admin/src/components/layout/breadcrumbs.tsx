"use client";

import { Fragment } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight } from "lucide-react";

import { buildCrumbs } from "@/lib/nav";

/** Одоогийн замаас автоматаар үүсэх зам заагч: Нүүр / Product / Шинэ. */
export function Breadcrumbs() {
  const pathname = usePathname();
  const crumbs = buildCrumbs(pathname);

  return (
    <nav aria-label="Breadcrumb" className="min-w-0">
      <ol className="flex min-w-0 items-center gap-0.5 text-[13px]">
        {crumbs.map((crumb, index) => {
          const last = index === crumbs.length - 1;
          return (
            <Fragment key={`${crumb.label}-${index}`}>
              {index > 0 ? (
                <ChevronRight className="size-3.5 shrink-0 text-rail-text-muted" aria-hidden />
              ) : null}
              <li className="min-w-0">
                {crumb.href && !last ? (
                  <Link
                    href={crumb.href}
                    className="block truncate rounded-[var(--radius-control)] px-1 py-0.5 text-rail-text-muted transition-colors hover:text-rail-text"
                  >
                    {crumb.label}
                  </Link>
                ) : (
                  <span
                    aria-current={last ? "page" : undefined}
                    className="block truncate px-1 py-0.5 font-medium text-rail-text"
                  >
                    {crumb.label}
                  </span>
                )}
              </li>
            </Fragment>
          );
        })}
      </ol>
    </nav>
  );
}
