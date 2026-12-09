"use client";

import { useCallback, useEffect, useState } from "react";

/** Доош гүйлгэхэд толгойг нуух босго — дээд хэсэгт байхад хэзээ ч нуухгүй */
const HIDE_AFTER_PX = 96;
/** Жижиг чичиргээнд (trackpad) толгой хийсэлдэхээс сэргийлнэ */
const SCROLL_DEADZONE_PX = 6;
/** Энэ хэмжээнээс доош гүйлгэсний дараа толгой нягтарч, дэвсгэр нь гарч ирнэ */
const COMPACT_AFTER_PX = 24;

interface HeaderScrollState {
  /** Доош гүйлгэж байгаа тул толгойг дээш нуусан */
  hidden: boolean;
  /** Хуудасны дээд хэсгээс холдсон — нягт хэлбэр, дэвсгэртэй */
  scrolled: boolean;
}

interface HeaderScroll extends HeaderScrollState {
  /** Нуугдсан толгойг шууд гаргана — клавиатурын фокус дотор нь орох үед */
  reveal: () => void;
}

/**
 * Толгойн гүйлгэх зан төлөв: доош гүйлгэхэд нуугдаж, дээш гүйлгэхэд шууд гарч ирнэ.
 * rAF-аар нэг frame-д нэг л удаа тооцоолно.
 */
export function useHeaderScroll(): HeaderScroll {
  const [state, setState] = useState<HeaderScrollState>({ hidden: false, scrolled: false });

  const reveal = useCallback(
    () => setState((prev) => (prev.hidden ? { ...prev, hidden: false } : prev)),
    [],
  );

  useEffect(() => {
    let lastY = window.scrollY;
    let ticking = false;

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = window.scrollY;
        const delta = y - lastY;
        setState((prev) => {
          const scrolled = y > COMPACT_AFTER_PX;
          let hidden = prev.hidden;
          if (y < HIDE_AFTER_PX) hidden = false;
          else if (delta > SCROLL_DEADZONE_PX) hidden = true;
          else if (delta < -SCROLL_DEADZONE_PX) hidden = false;
          return prev.hidden === hidden && prev.scrolled === scrolled ? prev : { hidden, scrolled };
        });
        lastY = y;
        ticking = false;
      });
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return { ...state, reveal };
}
