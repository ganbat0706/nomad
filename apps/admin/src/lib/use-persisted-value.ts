"use client";

import { useCallback, useSyncExternalStore } from "react";

/**
 * Браузерт хадгалагддаг жижиг UI сонголт (цэс хумигдсан эсэх, мөрийн нягт).
 *
 * `useSyncExternalStore` ашигласан шалтгаан: effect дотор `setState` дуудвал
 * нэмэлт render үүсгэдэг ба lint татгалздаг. Серверийн snapshot нь үргэлж
 * анхдагч утга тул hydration зөрүү гарахгүй.
 *
 * localStorage хаалттай (хувийн горим) бол бүх уншилт/бичилт try/catch-аар
 * залгигдаж, санах ойн кэшээр ажиллана.
 */
type Listener = () => void;

const listeners = new Map<string, Set<Listener>>();
const cache = new Map<string, string | null>();

function read(key: string): string | null {
  if (!cache.has(key)) {
    let value: string | null = null;
    try {
      value = window.localStorage.getItem(key);
    } catch {
      value = null;
    }
    cache.set(key, value);
  }
  return cache.get(key) ?? null;
}

function subscribe(key: string, listener: Listener): () => void {
  const set = listeners.get(key) ?? new Set<Listener>();
  set.add(listener);
  listeners.set(key, set);
  return () => {
    set.delete(listener);
  };
}

function write(key: string, value: string): void {
  cache.set(key, value);
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Хадгалж чадахгүй ч энэ хуудасны сонголт ажиллана.
  }
  listeners.get(key)?.forEach((listener) => listener());
}

export function usePersistedValue<T extends string>(
  key: string,
  fallback: T,
  allowed: readonly T[],
): readonly [T, (next: T) => void] {
  const subscribeKey = useCallback((listener: Listener) => subscribe(key, listener), [key]);

  const getSnapshot = useCallback((): T => {
    const stored = read(key);
    return stored !== null && (allowed as readonly string[]).includes(stored)
      ? (stored as T)
      : fallback;
  }, [key, fallback, allowed]);

  const getServerSnapshot = useCallback((): T => fallback, [fallback]);

  const value = useSyncExternalStore(subscribeKey, getSnapshot, getServerSnapshot);
  const setValue = useCallback((next: T) => write(key, next), [key]);

  return [value, setValue] as const;
}
