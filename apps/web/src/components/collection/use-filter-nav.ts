"use client";

import { useCallback, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import { toSearchString, type Filters } from "./filters";
import { useFilterTransition } from "./filter-nav-provider";

/**
 * Шүүлтүүрийн өөрчлөлтийг URL руу бичнэ. `push` ашигласнаар "Буцах" товч
 * өмнөх шүүлтүүрт буцаана; `scroll: false` — хэрэглэгч жагсаалтын дундаас
 * шүүхэд дэлгэц дээш үсрэхгүй.
 *
 * FilterNavProvider дотор бол хуваалцсан transition, үгүй бол локал — ингэснээр
 * `isPending` нь сүлжээ, хажуугийн багана, чипүүдэд нэгэн зэрэг тусна.
 */
export function useFilterNav() {
  const router = useRouter();
  const pathname = usePathname();
  const shared = useFilterTransition();
  const [localPending, localStart] = useTransition();
  const isPending = shared?.isPending ?? localPending;
  const startTransition = shared?.startTransition ?? localStart;

  const navigate = useCallback(
    (next: Filters) => {
      startTransition(() => {
        router.push(`${pathname}${toSearchString(next)}`, { scroll: false });
      });
    },
    [router, pathname, startTransition],
  );

  return { navigate, isPending };
}
