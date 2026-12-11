"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { site } from "@/lib/site";
import { formatPrice } from "@/lib/format";
import { EASE_OUT_SOFT } from "./use-overlay";

const MESSAGES = [
  site.tagline,
  "[TBD: delivery info]",
  `Free shipping on orders over ${formatPrice(site.freeShippingAbove)}`,
];

/** Brandbook: зарлал 4 секунд тутам солигдоно */
const ROTATE_MS = 4000;

/**
 * Толгойн дээрх улаан зурвас — мессежүүд зөөлөн эргэлдэнэ, хулгана тавихад
 * болон таб идэвхгүй үед зогсоно.
 */
export function AnnouncementBar() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    let timer: number | null = null;

    const start = () => {
      if (timer !== null) return;
      timer = window.setInterval(
        () => setIndex((current) => (current + 1) % MESSAGES.length),
        ROTATE_MS,
      );
    };
    const stop = () => {
      if (timer === null) return;
      window.clearInterval(timer);
      timer = null;
    };
    // Таб идэвхгүй үед эргэлтийг зогсооно — буцаж ирэхэд хагас дундаас биш, шинээр эхэлнэ
    const onVisibility = () => (document.hidden ? stop() : start());

    if (!document.hidden) start();
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      stop();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [paused]);

  return (
    <div
      className="relative z-30 flex h-9 items-center justify-center overflow-hidden bg-red px-4 text-ivory"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.p
          key={index}
          className="font-display max-w-full truncate text-center text-[11px] font-extrabold uppercase leading-none tracking-[0.12em] sm:text-xs"
          initial={{ y: 12, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -12, opacity: 0 }}
          transition={{ duration: 0.45, ease: EASE_OUT_SOFT }}
        >
          {MESSAGES[index]}
        </motion.p>
      </AnimatePresence>
    </div>
  );
}
