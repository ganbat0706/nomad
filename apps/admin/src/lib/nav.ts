import {
  FileText,
  FolderTree,
  LayoutDashboard,
  MessageSquareText,
  Package,
  Settings,
  ShoppingCart,
  TicketPercent,
  UserCog,
  Users,
  Warehouse,
  type LucideIcon,
} from "lucide-react";

import { hasPermission } from "./permissions";

export type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  /** Backend-ийн эрхийн түлхүүр. null = бүх нэвтэрсэн хэрэглэгчид нээлттэй. */
  permission: string | null;
};

/** Цэсний бүлэг. `label: null` = гарчиггүй дээд блок (Хяналтын самбар). */
export type NavGroup = {
  label: string | null;
  items: NavItem[];
};

/**
 * Зүүн цэс бүлгээр. Түлхүүр бүр backend-ийн permission-той яг ижил нэртэй
 * байх ёстой (`<entity>.list`). Шинэ цэс нэмэхдээ backend дээр seed
 * хийгдсэн эсэхийг шалга.
 */
export const NAV_GROUPS: NavGroup[] = [
  {
    label: null,
    items: [
      { href: "/", label: "Хяналтын самбар", icon: LayoutDashboard, permission: null },
    ],
  },
  {
    label: "Худалдаа",
    items: [
      { href: "/orders", label: "Захиалга", icon: ShoppingCart, permission: "order.list" },
      { href: "/customers", label: "Хэрэглэгч", icon: Users, permission: "customer.list" },
    ],
  },
  {
    label: "Каталог",
    items: [
      { href: "/products", label: "Бараа", icon: Package, permission: "product.list" },
      { href: "/categories", label: "Ангилал", icon: FolderTree, permission: "category.list" },
      { href: "/inventory", label: "Агуулах", icon: Warehouse, permission: "inventory.list" },
    ],
  },
  {
    label: "Маркетинг",
    items: [
      { href: "/coupons", label: "Хөнгөлөлт", icon: TicketPercent, permission: "coupon.list" },
      { href: "/reviews", label: "Сэтгэгдэл", icon: MessageSquareText, permission: "review.list" },
    ],
  },
  {
    label: "Систем",
    items: [
      { href: "/content", label: "Контент", icon: FileText, permission: "banner.list" },
      { href: "/settings", label: "Тохиргоо", icon: Settings, permission: "setting.list" },
      { href: "/staff", label: "Ажилтан", icon: UserCog, permission: "user.list" },
    ],
  },
];

/** Бүх цэсний хавтгай жагсаалт — идэвхтэй зүйл хайх, breadcrumb-д ашиглана. */
export const NAV_ITEMS: NavItem[] = NAV_GROUPS.flatMap((group) => group.items);

/** Эрхгүй цэсийг нуудаг (disable биш) — энэ төслийн горим. */
export function visibleNavItems(permissions: string[]): NavItem[] {
  return NAV_ITEMS.filter((item) => hasPermission(permissions, item.permission));
}

/** Бүлгээрээ шүүсэн цэс. Бүх зүйл нь нуугдсан бүлгийг огт буцаахгүй. */
export function visibleNavGroups(permissions: string[]): NavGroup[] {
  return NAV_GROUPS.map((group) => ({
    ...group,
    items: group.items.filter((item) => hasPermission(permissions, item.permission)),
  })).filter((group) => group.items.length > 0);
}

/** Идэвхтэй цэсийг олох — дэд зам (/products/123) ч эх цэсээ тодруулна. */
export function activeNavItem(pathname: string): NavItem | undefined {
  const matches = NAV_ITEMS.filter(
    (item) => pathname === item.href || (item.href !== "/" && pathname.startsWith(`${item.href}/`)),
  );
  return matches.sort((a, b) => b.href.length - a.href.length)[0];
}

/** Зам доторх нэмэлт сегментийн монгол нэр (breadcrumb-ийн сүүлийн хэсэг). */
const SEGMENT_LABELS: Record<string, string> = {
  new: "Шинэ",
  warehouses: "Агуулахууд",
};

export type Crumb = { label: string; href?: string };

/**
 * Замаас breadcrumb үүсгэнэ: `/products/new` → Нүүр / Бараа / Шинэ.
 * ID сегментийг «Дэлгэрэнгүй» гэж нэрлэнэ — нэр нь зөвхөн хуудасны
 * өгөгдлөөс мэдэгддэг тул энд таамаглахгүй.
 */
export function buildCrumbs(pathname: string): Crumb[] {
  const crumbs: Crumb[] = [{ label: "Нүүр", href: "/" }];
  if (pathname === "/") return crumbs;

  const active = activeNavItem(pathname);
  if (active && active.href !== "/") {
    crumbs.push({ label: active.label, href: active.href });
  }

  const base = active && active.href !== "/" ? active.href : "";
  const rest = pathname.slice(base.length).split("/").filter(Boolean);
  for (const segment of rest) {
    crumbs.push({ label: SEGMENT_LABELS[segment] ?? "Дэлгэрэнгүй" });
  }

  // Сүүлийн мөчир нь одоогийн хуудас тул холбоосгүй байна.
  const last = crumbs[crumbs.length - 1];
  if (last) crumbs[crumbs.length - 1] = { label: last.label };
  return crumbs;
}
