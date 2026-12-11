"use client";

import { useSyncExternalStore } from "react";
import {
  getServerSnapshot,
  getSnapshot,
  subscribe,
  toggleWishlist,
} from "./wishlist-store";

/**
 * Хүслийн жагсаалтын унших/бичих цорын ганц цэг.
 * Provider шаардлагагүй — төлөв модулийн store дээр байна.
 */
export function useWishlist() {
  const ids = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  return {
    ids,
    count: ids.length,
    has: (productId: string) => ids.includes(productId),
    toggle: toggleWishlist,
  };
}
