"use client";

import Link from "next/link";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";

import { RedlineMark } from "@/components/brand/redline-mark";
import { RedlineWordmark } from "@/components/brand/redline-wordmark";
import { SidebarNav } from "@/components/layout/sidebar-nav";
import { cn } from "@/lib/cn";

/** Brandийн тэмдэг — хумигдсан үед зөвхөн шугам+од. */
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
      aria-label="REDLINE Admin — home"
      className={cn(
        "flex h-[var(--topbar-height)] shrink-0 items-center",
        collapsed ? "justify-center px-2" : "gap-2 px-3",
        className,
      )}
    >
      {collapsed ? (
        <RedlineMark className="h-5 w-7 text-accent" />
      ) : (
        <span className="flex min-w-0 items-baseline gap-2">
          <RedlineWordmark className="h-[13px] w-[100px] text-rail-text" label="REDLINE" />
          <span className="text-[10px] uppercase tracking-wider text-rail-text-muted">
            Admin
          </span>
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
        "sticky top-0 hidden h-screen shrink-0 flex-col border-r border-rail-line bg-rail text-rail-text lg:flex",
        "transition-[width] duration-200 ease-[var(--ease-out-soft)]",
      )}
      style={{
        width: collapsed ? "var(--rail-width-collapsed)" : "var(--rail-width)",
      }}
    >
      <Brand collapsed={collapsed} />
      <SidebarNav permissions={permissions} collapsed={collapsed} />

      <div className={cn("border-t border-rail-line p-2", collapsed && "flex justify-center")}>
        <button
          type="button"
          onClick={onToggleCollapsed}
          aria-expanded={!collapsed}
          aria-label={collapsed ? "Expand menu" : "Collapse menu"}
          title={collapsed ? "Expand menu" : "Collapse menu"}
          className={cn(
            "flex h-8 items-center gap-2 rounded-[var(--radius-control)] text-xs text-rail-text-muted",
            "transition-colors hover:bg-rail-hover hover:text-rail-text",
            collapsed ? "w-8 justify-center" : "w-full px-2",
          )}
        >
          <ToggleIcon className="size-4 shrink-0" aria-hidden />
          {collapsed ? null : <span>Collapse menu</span>}
        </button>
      </div>
    </aside>
  );
}
