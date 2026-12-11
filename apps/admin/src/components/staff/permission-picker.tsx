"use client";

import { permissionGroupLabel, type PermissionGroup } from "@/app/(dashboard)/staff/_lib/staff";
import { Button } from "@/components/ui/button";

/**
 * Эрхийн сонголт. Эрхийн нэрс backend-ээс монголоор ирдэг тул шууд
 * харуулна. Бүлэг бүрийг бүхэлд нь сонгох/цуцлах боломжтой.
 */
export function PermissionPicker({
  groups,
  selected,
  onChange,
  disabled = false,
}: {
  groups: PermissionGroup[];
  selected: string[];
  onChange: (keys: string[]) => void;
  disabled?: boolean;
}) {
  function toggle(key: string) {
    onChange(selected.includes(key) ? selected.filter((item) => item !== key) : [...selected, key]);
  }

  function toggleGroup(group: PermissionGroup, on: boolean) {
    const keys = group.permissions.map((item) => item.key);
    onChange(on ? [...new Set([...selected, ...keys])] : selected.filter((k) => !keys.includes(k)));
  }

  if (groups.length === 0) {
    return <p className="text-sm text-muted">The permission list could not be loaded.</p>;
  }

  return (
    <div className="space-y-3">
      {groups.map((group) => {
        const keys = group.permissions.map((item) => item.key);
        const chosen = keys.filter((key) => selected.includes(key)).length;
        const all = chosen === keys.length;
        return (
          <div key={group.group} className="rounded-md border border-line">
            <div className="flex items-center justify-between gap-2 border-b border-line bg-canvas/60 px-3 py-2">
              <p className="text-sm font-medium text-ink">
                {permissionGroupLabel(group.group)}
                <span className="ml-2 text-xs font-normal text-muted">
                  {chosen}/{keys.length}
                </span>
              </p>
              {!disabled ? (
                <Button
                  variant="ghost"
                  size="sm"
                  type="button"
                  onClick={() => toggleGroup(group, !all)}
                >
                  {all ? "Clear all" : "Select all"}
                </Button>
              ) : null}
            </div>
            <div className="grid gap-1 p-3 sm:grid-cols-2">
              {group.permissions.map((permission) => (
                <label
                  key={permission.key}
                  className="flex items-start gap-2 rounded px-1 py-1 text-sm text-ink"
                >
                  <input
                    type="checkbox"
                    className="mt-0.5 size-4 accent-[var(--color-ink)]"
                    checked={selected.includes(permission.key)}
                    onChange={() => toggle(permission.key)}
                    disabled={disabled}
                  />
                  <span className="min-w-0">
                    <span className="block">{permission.name}</span>
                    <span className="block font-mono text-[11px] text-muted">
                      {permission.key}
                    </span>
                  </span>
                </label>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
