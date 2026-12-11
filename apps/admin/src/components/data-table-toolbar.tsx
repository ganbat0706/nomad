"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { Search } from "lucide-react";

import { Input } from "@/components/ui/input";

/**
 * Хүснэгтийн дээд зурвас — цагаан хуудасны эхний мөр, дэвсгэр дээр хөвдөггүй.
 * Нэг дараалал бүх хуудсанд: ол (хайлт) → нарийсга (шүүлтүүр) → үйлд (товч).
 * Ингэснээр ажилтан хуудас солиход хайлтыг нэг л газраас хайна.
 * Гурвуулаа байхгүй бол зурвас огт зурагдахгүй.
 */
export function DataTableToolbar({
  search,
  onSearchChange,
  searchPlaceholder = "Search...",
  filters,
  actions,
}: {
  search?: string;
  onSearchChange?: (value: string) => void;
  searchPlaceholder?: string;
  filters?: ReactNode;
  actions?: ReactNode;
}) {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Компонент салахад хүлээлгийн таймерыг цуцална.
  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  // Бичих бүрт хүсэлт явуулахгүйн тулд 400мс хүлээнэ.
  function handleChange(value: string) {
    if (!onSearchChange) return;
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => onSearchChange(value), 400);
  }

  if (!onSearchChange && !filters && !actions) return null;

  return (
    <div className="flex shrink-0 flex-wrap items-center gap-x-3 gap-y-2 border-b border-line bg-canvas px-4 py-2.5 sm:px-6">
      {onSearchChange ? (
        <div className="relative w-full sm:w-60">
          <Search
            className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-soft"
            aria-hidden
          />
          <Input
            type="search"
            defaultValue={search ?? ""}
            onChange={(event) => handleChange(event.target.value)}
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
            className="h-8 pl-8 text-[13px]"
          />
        </div>
      ) : null}

      {filters ? (
        // basis: утсан дээр шүүлтүүр шинэ мөрөнд бүтэн өргөнөөр орно
        <div className="min-w-0 flex-1 basis-56">{filters}</div>
      ) : null}

      {actions ? (
        <div className="ml-auto flex shrink-0 items-center gap-2">{actions}</div>
      ) : null}
    </div>
  );
}
