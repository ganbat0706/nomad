"use client";

import { useCallback, useState, type ReactNode } from "react";

import { MobileNav } from "@/components/layout/mobile-nav";
import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";
import { usePersistedValue } from "@/lib/use-persisted-value";
import type { AdminUser } from "@/lib/types";

const COLLAPSE_KEY = "redline-admin:sidebar-collapsed";
const COLLAPSE_VALUES = ["0", "1"] as const;

/**
 * Админы бүрхүүл. Эрхийн жагсаалт нь зөвхөн цэс нуухад хэрэглэгдэнэ —
 * жинхэнэ шалгалтыг backend хийнэ.
 */
export function DashboardShell({
  user,
  permissions,
  children,
}: {
  user: AdminUser;
  permissions: string[];
  children: ReactNode;
}) {
  // Цэсээр шилжихэд MobileNav-ийн onNavigate үүнийг хаана.
  const [mobileOpen, setMobileOpen] = useState(false);
  // Хумих сонголт браузерт хадгалагдана (try/catch-тай).
  const [collapseFlag, setCollapseFlag] = usePersistedValue(
    COLLAPSE_KEY,
    "0",
    COLLAPSE_VALUES,
  );
  const collapsed = collapseFlag === "1";

  const toggleCollapsed = useCallback(() => {
    setCollapseFlag(collapsed ? "0" : "1");
  }, [collapsed, setCollapseFlag]);

  return (
    <div className="flex h-dvh overflow-hidden">
      <Sidebar
        permissions={permissions}
        collapsed={collapsed}
        onToggleCollapsed={toggleCollapsed}
      />

      <MobileNav
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        permissions={permissions}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar user={user} onOpenSidebar={() => setMobileOpen(true)} />
        {/* Багана + min-h-0: доторх жагсаалт үлдсэн өндрийг яг дүүргэнэ,
            илүү өндөр агуулга (форм) энэ л хэсэгт гүйлгэгдэнэ. */}
        <main className="mx-auto flex w-full min-h-0 max-w-[90rem] flex-1 flex-col overflow-y-auto px-4 pb-6 pt-5 sm:px-6 sm:pt-6">
          {children}
        </main>
      </div>
    </div>
  );
}
