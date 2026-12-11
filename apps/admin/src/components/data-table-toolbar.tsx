"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { Search } from "lucide-react";

import { Input } from "@/components/ui/input";

/**
 * Хүснэгтийн дээд мөр — хайлт (сервер талд шүүгдэнэ) ба нэмэлт үйлдлүүд.
 * Зүүнд хайлт, баруунд үйлдэл гэсэн нэг дараалал бүх хуудсанд. Хоёул
 * байхгүй бол мөр огт зурагдахгүй — хоосон зурвас үлдээхгүй.
 */
export function DataTableToolbar({
  search,
  onSearchChange,
  searchPlaceholder = "Search...",
  children,
}: {
  search?: string;
  onSearchChange?: (value: string) => void;
  searchPlaceholder?: string;
  children?: ReactNode;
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

  if (!onSearchChange && !children) return null;

  return (
    <div className="flex flex-wrap items-center gap-2 border-b border-line px-3 py-3">
      {onSearchChange ? (
        <div className="relative min-w-0 flex-1 sm:max-w-xs">
          <Search
            className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted"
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
      ) : (
        <span className="flex-1" />
      )}

      {children ? (
        <div className="ml-auto flex shrink-0 items-center gap-2">{children}</div>
      ) : null}
    </div>
  );
}
