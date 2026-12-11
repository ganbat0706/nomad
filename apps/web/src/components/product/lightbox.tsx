"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { motion, type PanInfo } from "motion/react";
import { cn } from "@/lib/cn";

interface LightboxProps {
  images: string[];
  name: string;
  index: number;
  onIndexChange: (index: number) => void;
  onClose: () => void;
}

/** Хуруугаар шударч зураг солиход шаардагдах хамгийн бага зай (px) */
const SWIPE_THRESHOLD = 60;

const iconButton =
  "flex size-12 items-center justify-center text-ivory/70 transition-colors duration-300 hover:text-ivory";

/** Зургийг бүтэн дэлгэцээр харах. Esc / сум товч / шудрах хөдөлгөөнөөр удирдана. */
export function Lightbox({ images, name, index, onIndexChange, onClose }: LightboxProps) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const count = images.length;
  const prev = () => onIndexChange((index - 1 + count) % count);
  const next = () => onIndexChange((index + 1) % count);

  useEffect(() => {
    // Нээгдэхэд фокусыг хаах товч руу, хаахад буцааж өмнөх элемент рүү шилжүүлнэ
    const previouslyFocused = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    document.body.style.overflow = "hidden";

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") onIndexChange((index - 1 + count) % count);
      if (e.key === "ArrowRight") onIndexChange((index + 1) % count);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      previouslyFocused?.focus();
    };
  }, [index, count, onClose, onIndexChange]);

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (count < 2) return;
    if (info.offset.x < -SWIPE_THRESHOLD) next();
    else if (info.offset.x > SWIPE_THRESHOLD) prev();
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      role="dialog"
      aria-modal="true"
      aria-label={`${name} — image ${index + 1} of ${count}`}
      className="fixed inset-0 z-50 flex flex-col bg-ink"
    >
      <button
        type="button"
        aria-label="Close"
        onClick={onClose}
        className="absolute inset-0 cursor-zoom-out"
      />

      <div className="relative z-10 flex h-16 shrink-0 items-center justify-between px-2 md:px-4">
        <p className="eyebrow pl-2 text-ivory/70 tabular-nums">
          {index + 1} / {count}
        </p>
        <button ref={closeRef} type="button" aria-label="Close" onClick={onClose} className={iconButton}>
          <X className="size-6" />
        </button>
      </div>

      <div className="relative flex min-h-0 flex-1 items-center justify-center">
        <motion.div
          key={index}
          drag={count > 1 ? "x" : false}
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.15}
          onDragEnd={onDragEnd}
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="relative h-full w-full max-w-5xl cursor-grab touch-pan-y active:cursor-grabbing"
        >
          <Image
            src={images[index]}
            alt={`${name} — image ${index + 1}`}
            fill
            sizes="100vw"
            draggable={false}
            className="select-none object-contain"
          />
        </motion.div>

        {count > 1 && (
          <>
            <button
              type="button"
              aria-label="Previous image"
              onClick={prev}
              className={cn(iconButton, "absolute left-1 top-1/2 -translate-y-1/2 md:left-6")}
            >
              <ChevronLeft className="size-7" />
            </button>
            <button
              type="button"
              aria-label="Next image"
              onClick={next}
              className={cn(iconButton, "absolute right-1 top-1/2 -translate-y-1/2 md:right-6")}
            >
              <ChevronRight className="size-7" />
            </button>
          </>
        )}
      </div>

      {count > 1 && (
        <div
          role="tablist"
          aria-label="Images"
          className="relative z-10 flex h-16 shrink-0 items-center justify-center gap-1.5 pb-[env(safe-area-inset-bottom)]"
        >
          {images.map((src, i) => (
            <button
              key={src}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={`Image ${i + 1}`}
              onClick={() => onIndexChange(i)}
              className="flex h-8 items-center px-0.5"
            >
              <span
                className={cn(
                  "block h-0.5 transition-[width,background-color] duration-500 ease-[var(--ease-out-soft)]",
                  i === index ? "w-6 bg-ivory" : "w-3 bg-ivory/30",
                )}
              />
            </button>
          ))}
        </div>
      )}
    </motion.div>
  );
}
