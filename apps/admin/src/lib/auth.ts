import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { hasPermission } from "./permissions";
import type { AuthResult, Session } from "./types";

/** Токен — зөвхөн сервер уншина (httpOnly), localStorage ашиглахгүй. */
export const TOKEN_COOKIE = "redline_admin_token";
/** Customer + эрхийн жагсаалт. Мөн httpOnly — UI-г сервер талд бэлдэнэ. */
export const SESSION_COOKIE = "redline_admin_session";

const DEFAULT_MAX_AGE_SECONDS = 8 * 60 * 60;

export async function getToken(): Promise<string | null> {
  const store = await cookies();
  return store.get(TOKEN_COOKIE)?.value ?? null;
}

/** Нэвтэрсэн хэрэглэгчийн мэдээлэл, эсвэл null. */
export async function getSession(): Promise<Session | null> {
  const store = await cookies();
  const token = store.get(TOKEN_COOKIE)?.value;
  const raw = store.get(SESSION_COOKIE)?.value;
  if (!token || !raw) return null;
  return parseSession(raw);
}

/** Page хамгаалах: нэвтрээгүй бол /login руу шилжүүлнэ. */
export async function requireSession(): Promise<Session> {
  const session = await getSession();
  if (!session) redirect("/login");
  return session;
}

/** Серверийн талд эрх шалгах туслах. */
export async function sessionHasPermission(key?: string | null): Promise<boolean> {
  const session = await getSession();
  if (!session) return false;
  return hasPermission(session.permissions, key);
}

/** Нэвтрэлт амжилттай болсны дараа cookie-г бичнэ (route handler дотроос). */
export async function saveSession(auth: AuthResult): Promise<Session> {
  const session: Session = {
    user: auth.user,
    permissions: auth.permissions ?? permissionsFromToken(auth.token),
    expiresAt: auth.expiresAt,
  };
  const store = await cookies();
  const options = {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: maxAgeSeconds(auth.expiresAt),
  };
  store.set(TOKEN_COOKIE, auth.token, options);
  store.set(SESSION_COOKIE, JSON.stringify(session), options);
  return session;
}

/** Гарах — хоёр cookie-г цэвэрлэнэ. */
export async function clearSession(): Promise<void> {
  const store = await cookies();
  store.delete(TOKEN_COOKIE);
  store.delete(SESSION_COOKIE);
}

function maxAgeSeconds(expiresAt?: string): number {
  if (!expiresAt) return DEFAULT_MAX_AGE_SECONDS;
  const expiry = new Date(expiresAt).getTime();
  if (Number.isNaN(expiry)) return DEFAULT_MAX_AGE_SECONDS;
  const seconds = Math.floor((expiry - Date.now()) / 1000);
  return seconds > 0 ? seconds : DEFAULT_MAX_AGE_SECONDS;
}

function parseSession(raw: string): Session | null {
  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) return null;
    const session = parsed as Session;
    if (!session.user?.id) return null;
    return { ...session, permissions: session.permissions ?? [] };
  } catch {
    return null;
  }
}

/**
 * Login хариуд `permissions` ирээгүй үед JWT-ийн claim-аас салгаж авна.
 * Энд гарын үсгийг шалгахгүй — эрхийн жинхэнэ шалгалт backend дээр хийгдэнэ,
 * энэ нь зөвхөн цэс/товчийг нуух зорилготой.
 */
function permissionsFromToken(token: string): string[] {
  const payload = decodeTokenPayload(token);
  if (!payload) return [];
  const value = payload["permissions"] ?? payload["perms"];
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string");
}

function decodeTokenPayload(token: string): Record<string, unknown> | null {
  const segments = token.split(".");
  if (segments.length < 2) return null;
  try {
    const base64 = segments[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), "=");
    const json = Buffer.from(padded, "base64").toString("utf8");
    const parsed: unknown = JSON.parse(json);
    if (typeof parsed !== "object" || parsed === null) return null;
    return parsed as Record<string, unknown>;
  } catch {
    return null;
  }
}
