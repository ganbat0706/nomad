"use client";

import Link from "next/link";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";

import { SidebarNav } from "@/components/layout/sidebar-nav";
import { cn } from "@/lib/cn";

/** Тэмдэг — хумигдсан үед зөвхөн эхний үсэг. */
export function Brand({
  collapsed = false,
  className,
}: {
  collapsed?: boolean;
  className?: string;
}) {
  return (
    <Link
      href="/"
      aria-label="NOMAD админ — нүүр"
      className={cn(
        "flex h-[var(--topbar-height)] shrink-0 items-center",
        collapsed ? "justify-center px-2" : "gap-2 px-3",
        className,
      )}
    >
      <span className="flex size-6 shrink-0 items-center justify-center rounded-[var(--radius-control)] bg-ink text-[11px] font-bold text-surface">
        N
      </span>
      {collapsed ? null : (
        <span className="flex min-w-0 items-baseline gap-1.5">
          <span className="text-sm font-semibold tracking-[0.16em] text-ink">NOMAD</span>
          <span className="text-[10px] uppercase tracking-wider text-muted-soft">админ</span>
        </span>
      )}
    </Link>
  );
}

/**
 * Том дэлгэцийн байнгын цэс. Хумих сонголтыг эцэг компонент хадгална
 * (localStorage) — энд зөвхөн харагдац.
 */
export function Sidebar({
  permissions,
  collapsed,
  onToggleCollapsed,
}: {
  permissions: string[];
  collapsed: boolean;
  onToggleCollapsed: () => void;
}) {
  const ToggleIcon = collapsed ? PanelLeftOpen : PanelLeftClose;

  return (
    <aside
      className={cn(
        "sticky top-0 hidden h-screen shrink-0 flex-col border-r border-line bg-rail lg:flex",
        "transition-[width] duration-200 ease-[var(--ease-out-soft)]",
      )}
      style={{
        width: collapsed ? "var(--rail-width-collapsed)" : "var(--rail-width)",
      }}
    >
      <Brand collapsed={collapsed} />
      <SidebarNav permissions={permissions} collapsed={collapsed} />

      <div className={cn("border-t border-line p-2", collapsed && "flex justify-center")}>
        <button
          type="button"
          onClick={onToggleCollapsed}
          aria-expanded={!collapsed}
          aria-label={collapsed ? "Цэсийг дэлгэх" : "Цэсийг хумих"}
          title={collapsed ? "Цэсийг дэлгэх" : "Цэсийг хумих"}
          className={cn(
            "flex h-8 items-center gap-2 rounded-[var(--radius-control)] text-xs text-muted",
            "transition-colors hover:bg-canvas hover:text-ink",
            collapsed ? "w-8 justify-center" : "w-full px-2",
          )}
        >
          <ToggleIcon className="size-4 shrink-0" aria-hidden />
          {collapsed ? null : <span>Цэсийг хумих</span>}
        </button>
      </div>
    </aside>
  );
}
