"use client";

import Link from "next/link";
import type { ReactNode } from "react";

/**
 * Хуудсан доторх табын нэг хэв маяг. Хоёр хэлбэр:
 *   `TabBar`   — төлөв нь компонент дотор (`useState`) байх үед
 *   `TabLinks` — таб бүр өөрийн замтай үед (`/inventory`, `/inventory/...`)
 * Хоёул `.tab-item` класс ашигладаг тул харагдац яг ижил.
 */
export type TabItem<T extends string> = {
  id: T;
  label: string;
  /** Баруун талд гарах тоо (хүлээгдэж буй сэтгэгдэл г.м.). */
  badge?: ReactNode;
};

export function TabBar<T extends string>({
  items,
  value,
  onChange,
  label,
}: {
  items: TabItem<T>[];
  value: T;
  onChange: (id: T) => void;
  label: string;
}) {
  if (items.length < 2) return null;

  return (
    <div className="-mb-px flex gap-5 overflow-x-auto" role="tablist" aria-label={label}>
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          role="tab"
          aria-selected={value === item.id}
          data-active={value === item.id}
          onClick={() => onChange(item.id)}
          className="tab-item"
        >
          {item.label}
          {item.badge}
        </button>
      ))}
    </div>
  );
}

export function TabLinks({
  items,
  pathname,
  label,
}: {
  items: { href: string; label: string }[];
  pathname: string;
  label: string;
}) {
  if (items.length < 2) return null;

  return (
    <nav aria-label={label} className="-mb-px flex gap-5 overflow-x-auto">
      {items.map((item) => {
        const active = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            data-active={active}
            className="tab-item"
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
