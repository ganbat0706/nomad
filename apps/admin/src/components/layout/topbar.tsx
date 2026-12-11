"use client";

import { useEffect, useState } from "react";
import { Menu } from "lucide-react";

import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { UserMenu } from "@/components/layout/user-menu";
import { cn } from "@/lib/cn";
import type { AdminUser } from "@/lib/types";

/**
 * Дээд мөр — зам заагч ба ажилтны цэс. Наалдмал: гүйлгэхэд доод хүрээ нь
 * тодорч, агуулга доогуур нь өнгөрч байгааг заана.
 */
export function Topbar({
  user,
  onOpenSidebar,
}: {
  user: AdminUser;
  onOpenSidebar: () => void;
}) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 4);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-30 flex h-[var(--topbar-height)] shrink-0 items-center gap-2",
        "border-b bg-canvas/80 px-3 backdrop-blur-md sm:px-6",
        "transition-colors duration-200 ease-[var(--ease-out-soft)]",
        scrolled ? "border-line" : "border-transparent",
      )}
    >
      <button
        type="button"
        onClick={onOpenSidebar}
        aria-label="Цэс нээх"
        className="-ml-1 rounded-[var(--radius-control)] p-1.5 text-ink transition-colors hover:bg-canvas lg:hidden"
      >
        <Menu className="size-5" aria-hidden />
      </button>

      <Breadcrumbs />

      <div className="ml-auto flex shrink-0 items-center gap-2">
        <UserMenu user={user} />
      </div>
    </header>
  );
}
