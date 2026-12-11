"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";

/**
 * Hero-гийн хамгийн жижиг client хэсгүүд.
 * Текст өөрөө сервер дээр рендерлэгдэнэ — энд зөвхөн гарч ирэх хөдөлгөөн.
 */

/** Доороос "хайчилж" гарч ирэх мөр. Гарчгийн мөр бүрт дараалсан delay өгнө. */
export function RiseIn({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const reduced = useReducedMotion();
  return (
    // Зөвхөн босоо тэнхлэгт хайчилна; padding нь "д", "у"-гийн сүүлийг хайчлахаас хамгаална
    <span
      className={`-my-[0.12em] block overflow-x-visible overflow-y-clip py-[0.12em] ${className ?? ""}`}
    >
      <motion.span
        className="block"
        initial={reduced ? false : { y: "125%" }}
        animate={{ y: 0 }}
        transition={{ duration: 0.9, delay, ease: [0.16, 1, 0.3, 1] }}
      >
        {children}
      </motion.span>
    </span>
  );
}

/** Зөөлөн бүдгэрч гарч ирэх блок — хоёрдогч текст, товчнуудад. */
export function FadeIn({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduced ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}

/** Доош гүйлгэхийг сануулах босоо шугам — цэг нь дээрээс доош давтан урсана. */
export function ScrollCue({ label }: { label: string }) {
  const reduced = useReducedMotion();
  return (
    <span className="inline-flex items-center gap-3">
      <span className="relative block h-10 w-px overflow-hidden bg-ivory/25" aria-hidden>
        <motion.span
          className="absolute inset-x-0 top-0 h-4 bg-ivory"
          initial={{ y: "-100%" }}
          animate={reduced ? { y: 0 } : { y: ["-100%", "250%"] }}
          transition={reduced ? undefined : { duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
        />
      </span>
      <span className="eyebrow text-ivory/60">{label}</span>
    </span>
  );
}
