"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, LoaderCircle, LogOut } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/cn";
import type { AdminUser } from "@/lib/types";

/**
 * Баруун дээд булангийн ажилтны цэс — нэр, дүр, гарах. Гарахдаа cookie-г
 * сервер талд цэвэрлээд нэвтрэх хуудас руу буцаана.
 */
export function UserMenu({ user }: { user: AdminUser }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: MouseEvent) {
      if (!wrapRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  async function handleLogout() {
    setLoading(true);
    try {
      await fetch("/api/session", { method: "DELETE" });
      router.replace("/login");
      router.refresh();
    } catch {
      toast.error("Sign out failed. Please try again.");
      setLoading(false);
    }
  }

  // Дүрийн нэр нэвтрэх нэртэй давхцаж байвал давхардуулж харуулахгүй.
  const roles = (user.roles ?? []).filter((role) => role !== user.username);

  return (
    <div ref={wrapRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label="Account menu"
        className={cn(
          "flex h-9 items-center gap-2 rounded-[var(--radius-control)] border border-transparent pl-1.5 pr-2",
          "transition-colors hover:bg-rail-hover",
          open && "border-rail-line bg-rail-hover",
        )}
      >
        <span
          aria-hidden
          className="flex size-6 items-center justify-center rounded-full bg-accent text-[10px] font-semibold text-rail-text"
        >
          {user.initials || user.name.slice(0, 2).toUpperCase()}
        </span>
        <span className="hidden max-w-32 truncate text-xs font-medium text-rail-text sm:block">
          {user.name}
        </span>
        <ChevronDown
          className={cn("size-3.5 text-rail-text-muted transition-transform", open && "rotate-180")}
          aria-hidden
        />
      </button>

      {open ? (
        <div
          role="menu"
          aria-label="Account menu"
          className="panel absolute right-0 top-[calc(100%+0.375rem)] z-50 w-56 p-1 text-ink shadow-[var(--shadow-pop)]"
        >
          <div className="border-b border-line px-2.5 py-2">
            <p className="truncate text-sm font-medium text-ink">{user.name}</p>
            <p className="truncate text-xs text-muted">{user.username}</p>
            {roles.length > 0 ? (
              <p className="mt-1.5 flex flex-wrap gap-1">
                {roles.map((role) => (
                  <Badge key={role} tone="info">
                    {role}
                  </Badge>
                ))}
              </p>
            ) : null}
          </div>
          <button
            type="button"
            role="menuitem"
            onClick={handleLogout}
            disabled={loading}
            className="menu-item mt-1 disabled:opacity-60"
          >
            {loading ? (
              <LoaderCircle className="size-4 shrink-0 animate-spin" aria-hidden />
            ) : (
              <LogOut className="size-4 shrink-0" aria-hidden />
            )}
            Sign out
          </button>
        </div>
      ) : null}
    </div>
  );
}
