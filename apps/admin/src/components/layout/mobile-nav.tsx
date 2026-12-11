"use client";

import { useEffect, useRef } from "react";
import { X } from "lucide-react";

import { Brand } from "@/components/layout/sidebar";
import { SidebarNav } from "@/components/layout/sidebar-nav";
import { cn } from "@/lib/cn";

const FOCUSABLE =
  'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])';

/**
 * Phoneны гулсан цэс. Нээлттэй үед Escape хаана, Tab нь зөвхөн цэс дотор
 * эргэлдэнэ, хаагдахад фокус гамбургер товч руу буцна.
 */
export function MobileNav({
  open,
  onClose,
  permissions,
}: {
  open: boolean;
  onClose: () => void;
  permissions: string[];
}) {
  const panelRef = useRef<HTMLElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const restoreRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;
    restoreRef.current = document.activeElement as HTMLElement | null;

    const panel = panelRef.current;
    // Close товч дээр фокус эхэлнэ — Esc мэдэхгүй хүн ч гараараа хаана.
    closeRef.current?.focus();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab" || !panel) return;
      const nodes = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE));
      if (nodes.length === 0) return;
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      restoreRef.current?.focus?.();
    };
  }, [open, onClose]);

  return (
    <div
      className={cn("fixed inset-0 z-40 lg:hidden", open ? "visible" : "invisible")}
      aria-hidden={!open}
    >
      <div
        className={cn(
          "absolute inset-0 bg-ink/40 transition-opacity duration-200",
          open ? "opacity-100" : "opacity-0",
        )}
        onClick={onClose}
      />
      <aside
        ref={panelRef}
        role="dialog"
        aria-modal={open ? true : undefined}
        aria-label="Main navigation"
        className={cn(
          "absolute inset-y-0 left-0 flex w-[17rem] max-w-[85vw] flex-col border-r border-rail-line bg-rail text-rail-text",
          "shadow-[var(--shadow-pop)] transition-transform duration-200 ease-[var(--ease-out-soft)]",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex h-[var(--topbar-height)] shrink-0 items-center justify-between border-b border-rail-line pr-2">
          <Brand />
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="rounded-[var(--radius-control)] p-1.5 text-rail-text-muted transition-colors hover:bg-rail-hover hover:text-rail-text"
            tabIndex={open ? 0 : -1}
          >
            <X className="size-4" aria-hidden />
          </button>
        </div>
        <SidebarNav permissions={permissions} onNavigate={onClose} />
      </aside>
    </div>
  );
}
