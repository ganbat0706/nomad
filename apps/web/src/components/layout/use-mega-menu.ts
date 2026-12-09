"use client";

import { useCallback, useEffect, useRef, useState, type FocusEvent, type RefObject } from "react";

/** Хулгана толгойноос гарсны дараа цэсийг хаах хүртэлх хугацаа (hover intent) */
const CLOSE_DELAY_MS = 180;

/**
 * Desktop mega menu-ийн нээх/хаах төлөв: hover intent-тэй хаалт, Escape дарахад
 * фокусыг товч руу буцаах, гадна товшиход болон клавиатурын фокус гарахад хаах.
 */
export function useMegaMenu(
  containerRef: RefObject<HTMLElement | null>,
  triggerRef: RefObject<HTMLElement | null>,
) {
  const [open, setOpen] = useState(false);
  const closeTimer = useRef<number | null>(null);

  const cancelClose = useCallback(() => {
    if (closeTimer.current !== null) {
      window.clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  }, []);

  const openMenu = useCallback(() => {
    cancelClose();
    setOpen(true);
  }, [cancelClose]);

  const closeMenu = useCallback(() => {
    cancelClose();
    setOpen(false);
  }, [cancelClose]);

  const scheduleClose = useCallback(() => {
    cancelClose();
    closeTimer.current = window.setTimeout(() => setOpen(false), CLOSE_DELAY_MS);
  }, [cancelClose]);

  useEffect(() => cancelClose, [cancelClose]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      triggerRef.current?.focus();
    };
    const onPointerDown = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open, containerRef, triggerRef]);

  /** Клавиатурын фокус толгойноос бүрмөсөн гарвал цэс хаагдана */
  const onContainerBlur = useCallback((event: FocusEvent<HTMLElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOpen(false);
  }, []);

  return { open, openMenu, closeMenu, scheduleClose, cancelClose, onContainerBlur };
}
