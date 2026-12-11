/**
 * Эрхийн түлхүүр нь backend-тэй яг ижил: `<entity>.list|create|update|delete`.
 * Энэ файл сервер, браузер хоёуланд ачаалагддаг тул next/headers ашиглахгүй.
 */
export type PermissionAction = "list" | "create" | "update" | "delete";

export function permissionKey(entity: string, action: PermissionAction): string {
  return `${entity}.${action}`;
}

/**
 * Түлхүүр байгаа эсэх. `*` эрхтэй хэрэглэгч (owner) бүхнийг харна.
 * Эцсийн шалгалт backend дээр хийгддэг — энэ нь зөвхөн UI-г нуух зориулалттай.
 */
export function hasPermission(permissions: string[], key?: string | null): boolean {
  if (!key) return true;
  if (permissions.includes("*")) return true;
  return permissions.includes(key);
}

export function hasAnyPermission(permissions: string[], keys: string[]): boolean {
  if (keys.length === 0) return true;
  return keys.some((key) => hasPermission(permissions, key));
}
