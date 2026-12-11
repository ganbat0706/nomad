"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/cn";
import { visibleNavGroups } from "@/lib/nav";

/**
 * Зүүн цэс — логик бүлгүүдэд хуваагдсан. Permissionsгүй зүйлсийг нуудаг (disable
 * хийдэггүй). Хумигдсан горимд зөвхөн дүрс үлдэнэ.
 */
export function SidebarNav({
  permissions,
  collapsed = false,
  onNavigate,
}: {
  permissions: string[];
  collapsed?: boolean;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const groups = visibleNavGroups(permissions);

  return (
    <nav
      aria-label="Main navigation"
      className={cn("flex-1 overflow-y-auto py-3", collapsed ? "px-2" : "px-3")}
    >
      {groups.map((group, index) => (
        <div key={group.label ?? "root"} className={index > 0 ? "mt-4" : undefined}>
          {group.label ? (
            collapsed ? (
              <div className="mx-2 mb-2 border-t border-rail-line" aria-hidden />
            ) : (
              <p className="rail-label mb-1 px-2">{group.label}</p>
            )
          ) : null}
          <ul className="space-y-px">
            {group.items.map((item) => {
              const active =
                pathname === item.href ||
                (item.href !== "/" && pathname.startsWith(`${item.href}/`));
              const Icon = item.icon;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={onNavigate}
                    aria-current={active ? "page" : undefined}
                    title={collapsed ? item.label : undefined}
                    className={cn(
                      "group relative flex items-center rounded-[var(--radius-control)] text-[13px]",
                      "transition-colors duration-150 ease-[var(--ease-out-soft)]",
                      collapsed ? "h-9 justify-center" : "h-9 gap-2.5 px-2",
                      active
                        ? "bg-rail-hover font-medium text-rail-text shadow-[inset_0_0_0_1px_var(--color-rail-line)]"
                        : "text-rail-text-muted hover:bg-rail-hover/70 hover:text-rail-text",
                    )}
                  >
                    {/* Active зүйлийн зүүн ирмэгийн тэмдэг */}
                    <span
                      aria-hidden
                      className={cn(
                        // Идэвхтэй мөрийн зүүн ирмэгийн брэндийн тэмдэглэгээ
                        "absolute left-0 top-1/2 h-3.5 w-[3px] -translate-y-1/2 rounded-r-full bg-accent transition-opacity",
                        active ? "opacity-100" : "opacity-0",
                        collapsed && "-left-1",
                      )}
                    />
                    <Icon
                      className={cn(
                        "size-4 shrink-0",
                        active ? "text-rail-text" : "text-rail-text-muted group-hover:text-rail-text",
                      )}
                      aria-hidden
                    />
                    {collapsed ? (
                      <span className="sr-only">{item.label}</span>
                    ) : (
                      <span className="truncate">{item.label}</span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}
