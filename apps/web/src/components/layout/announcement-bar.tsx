"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { site } from "@/lib/site";
import { formatPrice } from "@/lib/format";
import { EASE_OUT_SOFT } from "./use-overlay";

const MESSAGES = [
  `Free shipping on orders over ${formatPrice(site.freeShippingAbove)}`,
  "24-hour delivery in Ulaanbaatar",
  "Free exchanges & returns within 14 days",
];

/** Мессеж уншихад хангалттай урт, гэхдээ уйтгартай биш */
const ROTATE_MS = 5000;

/** Толгойн дээрх нимгэн хар зурвас — мессежүүд зөөлөн эргэлдэнэ, хулгана тавихад болон таб идэвхгүй үед зогсоно */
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
      className="relative z-30 flex h-9 items-center justify-center overflow-hidden bg-ink px-4 text-ivory"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.p
          key={index}
          className="max-w-full truncate text-center text-[10.5px] font-medium uppercase leading-none tracking-[0.14em] sm:text-[11px] sm:tracking-[0.16em]"
          initial={{ y: 12, opacity: 0, filter: "blur(3px)" }}
          animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
          exit={{ y: -12, opacity: 0, filter: "blur(3px)" }}
          transition={{ duration: 0.5, ease: EASE_OUT_SOFT }}
        >
          {MESSAGES[index]}
        </motion.p>
      </AnimatePresence>
    </div>
  );
}
