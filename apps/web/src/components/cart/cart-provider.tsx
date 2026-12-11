"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { CartLine } from "@/lib/types";
import { site } from "@/lib/site";

/**
 * Сагсны төлөв.
 *
 * Одоогоор зөвхөн браузерын localStorage дээр хадгална. Backend бэлэн болоход
 * `/v1/cart/:token` endpoint рүү синк хийх давхарга энд нэмэгдэнэ — гадна
 * талын API (`useCart`) өөрчлөгдөхгүй.
 */

const STORAGE_KEY = "redline.cart.v1";

interface CartState {
  lines: CartLine[];
  /** Сагсны хажуугийн цонх нээлттэй эсэх */
  isOpen: boolean;
  /** localStorage-оос уншиж дуусаагүй үед true — SSR-тэй зөрчилдөхөөс сэргийлнэ */
  isHydrating: boolean;
  itemCount: number;
  subtotal: number;
  shipping: number;
  total: number;
  freeShippingRemaining: number;
  addLine: (line: Omit<CartLine, "key">) => void;
  removeLine: (key: string) => void;
  setQuantity: (key: string, quantity: number) => void;
  clear: () => void;
  openCart: () => void;
  closeCart: () => void;
}

const CartContext = createContext<CartState | null>(null);

const SHIPPING_FEE = 8_000;

function lineKey(line: Omit<CartLine, "key">): string {
  return `${line.productId}:${line.color}:${line.size}`;
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isHydrating, setIsHydrating] = useState(true);

  // localStorage-оос сэргээх. Дараагийн frame дээр тавина — effect дотор
  // шууд setState хийвэл каскад render үүсгэнэ (react-hooks/set-state-in-effect).
  useEffect(() => {
    let restored: CartLine[] | null = null;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) restored = JSON.parse(raw) as CartLine[];
    } catch {
      // Хадгалалт боломжгүй (private горим) — хоосон сагсаар үргэлжилнэ
    }
    const frame = window.requestAnimationFrame(() => {
      if (restored) setLines(restored);
      setIsHydrating(false);
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  // Өөрчлөлт бүрд буцааж хадгалах
  useEffect(() => {
    if (isHydrating) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
    } catch {
      // Хадгалах боломжгүй — сагс тухайн таб дотор л ажиллана
    }
  }, [lines, isHydrating]);

  // Сагс нээлттэй үед хуудас гүйлгэхийг зогсооно
  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  const addLine = useCallback((incoming: Omit<CartLine, "key">) => {
    const key = lineKey(incoming);
    setLines((prev) => {
      const existing = prev.find((l) => l.key === key);
      if (existing) {
        // Үлдэгдлээс хэтрүүлэхгүй
        const quantity = Math.min(existing.quantity + incoming.quantity, incoming.maxQuantity);
        return prev.map((l) => (l.key === key ? { ...l, quantity } : l));
      }
      return [...prev, { ...incoming, key }];
    });
    setIsOpen(true);
  }, []);

  const removeLine = useCallback((key: string) => {
    setLines((prev) => prev.filter((l) => l.key !== key));
  }, []);

  const setQuantity = useCallback((key: string, quantity: number) => {
    setLines((prev) =>
      quantity <= 0
        ? prev.filter((l) => l.key !== key)
        : prev.map((l) =>
            l.key === key ? { ...l, quantity: Math.min(quantity, l.maxQuantity) } : l,
          ),
    );
  }, []);

  const clear = useCallback(() => setLines([]), []);
  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);

  const value = useMemo<CartState>(() => {
    const itemCount = lines.reduce((sum, l) => sum + l.quantity, 0);
    const subtotal = lines.reduce((sum, l) => sum + l.price * l.quantity, 0);
    const qualifiesFreeShipping = subtotal >= site.freeShippingAbove;
    const shipping = itemCount === 0 || qualifiesFreeShipping ? 0 : SHIPPING_FEE;

    return {
      lines,
      isOpen,
      isHydrating,
      itemCount,
      subtotal,
      shipping,
      total: subtotal + shipping,
      freeShippingRemaining: Math.max(0, site.freeShippingAbove - subtotal),
      addLine,
      removeLine,
      setQuantity,
      clear,
      openCart,
      closeCart,
    };
  }, [lines, isOpen, isHydrating, addLine, removeLine, setQuantity, clear, openCart, closeCart]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartState {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used within a CartProvider");
  return context;
}
