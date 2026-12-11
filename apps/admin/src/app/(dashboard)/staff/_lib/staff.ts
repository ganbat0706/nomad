/**
 * Ажилтны домэйн. Талбарууд backend-ийн `models.CoreUser`,
 * `models.CoreRole`, `models.CorePermission`-той яг ижил (camelCase).
 *
 * Анхаар: ажилтны дүрүүд болон дүрийн эрхүүд нь ID биш **түлхүүрээр**
 * илгээгддэг (`roles: ["admin"]`, `permissions: ["banner.list"]`).
 */

export type StaffUser = {
  id: string;
  username: string;
  name: string;
  initials: string;
  active: boolean;
  lastLoginAt: string | null;
  /** Дүрийн түлхүүрүүд (core_role.key). */
  roles?: string[];
  createdAt: string;
  updatedAt: string;
};

export type Role = {
  id: string;
  key: string;
  label: string;
  nameZh: string;
  /** Системийн үндсэн дүр — backend засах ч, устгах ч зөвшөөрөхгүй. */
  builtin: boolean;
  /** Эрхийн түлхүүрүүд. */
  permissions: string[];
  createdAt: string;
  updatedAt: string;
};

export type Permission = {
  key: string;
  name: string;
  permissionGroup: string;
  path: string;
  sortOrder: number;
};

export type PermissionGroup = {
  group: string;
  permissions: Permission[];
};

/** `POST /core/permission/list`-ээс ирэх бүлгийн монгол нэрс. */
const GROUP_LABELS: Record<string, string> = {
  dashboard: "Хяналтын самбар",
  catalog: "Каталог",
  inventory: "Агуулах",
  sales: "Худалдаа",
  marketing: "Маркетинг",
  content: "Контент",
  settings: "Тохиргоо",
};

export function permissionGroupLabel(group: string): string {
  return GROUP_LABELS[group] ?? group;
}

/** Дүрийн түлхүүрийг хүний уншиж болох нэр болгоно. */
export function roleLabel(roles: Role[], key: string): string {
  return roles.find((role) => role.key === key)?.label ?? key;
}

export const MIN_PASSWORD_LENGTH = 8;
