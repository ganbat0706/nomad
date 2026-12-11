"use client";

import { Rows2, Rows3 } from "lucide-react";

import type { Density } from "@/components/data-table-states";
import { cn } from "@/lib/cn";

/**
 * Нягт / тав тухтай хоёр горим. Хуудаслалтын мөрөнд «Мөр 20»-ийн хажууд
 * суудаг — хоёул «хэдэн мөр харагдах вэ» гэдэг нэг асуултын хариу.
 */
export function DensityToggle({
  density,
  onChange,
}: {
  density: Density;
  onChange: (density: Density) => void;
}) {
  const options: { id: Density; label: string; icon: typeof Rows2 }[] = [
    { id: "compact", label: "Нягт харагдац", icon: Rows3 },
    { id: "comfortable", label: "Тав тухтай харагдац", icon: Rows2 },
  ];

  return (
    <div
      className="hidden items-center gap-0.5 rounded-[var(--radius-control)] border border-line p-0.5 sm:flex"
      role="group"
      aria-label="Мөрийн нягт"
    >
      {options.map((option) => {
        const Icon = option.icon;
        const active = density === option.id;
        return (
          <button
            key={option.id}
            type="button"
            onClick={() => onChange(option.id)}
            aria-pressed={active}
            aria-label={option.label}
            title={option.label}
            className={cn(
              "flex size-6 items-center justify-center rounded-[4px] transition-colors",
              active ? "bg-ink text-surface" : "text-muted hover:bg-canvas hover:text-ink",
            )}
          >
            <Icon className="size-3.5" aria-hidden />
          </button>
        );
      })}
    </div>
  );
}
