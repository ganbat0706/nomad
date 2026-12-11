/**
 * Хүслийн жагсаалт — браузерын localStorage дээрх жижиг гадаад хадгалалт.
 *
 * Context биш модулийн store ашигласан шалтгаан: React-ийн `useSyncExternalStore`
 * нь сервер дээрх хоосон төлөв ба клиентийн бодит төлөвийг hydration зөрчилгүй
 * холбодог; effect дотор setState дуудах шаардлагагүй болно.
 *
 * Backend-ийн акаунт бэлэн болоход энэ файлын дотор тал сервертэй синк болно —
 * `useWishlist()`-ийн гэрээ өөрчлөгдөхгүй.
 */

const STORAGE_KEY = "redline.wishlist.v1";

/** Сервер дээрх тогтмол хоосон төлөв — ижил reference байх ёстой */
const EMPTY: readonly string[] = [];

let snapshot: readonly string[] = EMPTY;
let loaded = false;
const listeners = new Set<() => void>();

function readStorage(): readonly string[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY;
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return EMPTY;
    const ids = parsed.filter((value): value is string => typeof value === "string");
    return ids.length ? ids : EMPTY;
  } catch {
    // Private mode, quota, эвдэрсэн JSON — жагсаалт санах ойд л амьдарна
    return EMPTY;
  }
}

/**
 * Өөр табын бичилтийг барина. Үгүй бол хоёр таб тус тусдаа snapshot барьж,
 * сүүлийн бичилт нөгөөгийн зүрхэлсэн барааг бүхэлд нь дарна.
 */
function onStorage(event: StorageEvent) {
  if (event.key !== null && event.key !== STORAGE_KEY) return;
  snapshot = readStorage();
  listeners.forEach((listener) => listener());
}

export function subscribe(listener: () => void) {
  // Эхний subscribe бол клиент дээр мөн гэсэн үг — энд л localStorage-г уншина
  if (!loaded) {
    loaded = true;
    snapshot = readStorage();
  }
  if (listeners.size === 0) window.addEventListener("storage", onStorage);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener("storage", onStorage);
  };
}

export function getSnapshot(): readonly string[] {
  return snapshot;
}

export function getServerSnapshot(): readonly string[] {
  return EMPTY;
}

export function toggleWishlist(productId: string) {
  const current = snapshot;
  const next = current.includes(productId)
    ? current.filter((id) => id !== productId)
    : [...current, productId];
  snapshot = next.length ? next : EMPTY;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
  } catch {
    // Хадгалах боломжгүй — энэ табад л ажиллана
  }
  listeners.forEach((listener) => listener());
}
