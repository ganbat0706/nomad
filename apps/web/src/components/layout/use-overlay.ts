"use client";

import { useEffect, type RefObject } from "react";

/** Брэндийн стандарт easing — globals.css доторх `--ease-out-soft`-той ижил */
export const EASE_OUT_SOFT: [number, number, number, number] = [0.16, 1, 0.3, 1];

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), ' +
  'textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

interface OverlayOptions {
  /** Нээгдэхэд хамгийн түрүүнд фокус авах элемент. Байхгүй бол эхний фокуслагдах элемент */
  initialFocus?: RefObject<HTMLElement | null>;
}

/**
 * Бүтэн дэлгэцийн давхарга (mobile цэс, хайлт) бүрт хэрэгтэй нийтлэг зан төлөв:
 * Escape дарахад хаагдана, Tab нь давхаргын дотор л эргэлдэнэ, ард нь хуудас
 * гүйлгэхгүй, хаагдахад фокус өмнөх байрандаа буцна.
 */
export function useOverlay(
  open: boolean,
  onClose: () => void,
  panelRef: RefObject<HTMLElement | null>,
  options: OverlayOptions = {},
) {
  const initialFocus = options.initialFocus;

  useEffect(() => {
    if (!open) return;

    const previouslyFocused = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    // motion-ийн элемент DOM-д бүрэн суусны дараа фокуслахын тулд нэг frame хүлээнэ
    const frame = requestAnimationFrame(() => {
      const target =
        initialFocus?.current ?? panelRef.current?.querySelector<HTMLElement>(FOCUSABLE);
      target?.focus();
    });

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab" || !panelRef.current) return;

      const items = Array.from(panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
        (el) => el.offsetParent !== null,
      );
      if (items.length === 0) return;

      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      const outside = !panelRef.current.contains(active);

      if (event.shiftKey && (active === first || outside)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (active === last || outside)) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      previouslyFocused?.focus();
    };
  }, [open, onClose, panelRef, initialFocus]);
}
