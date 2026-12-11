"use client";

import { useId } from "react";
import { MARK_BAR, MARK_VIEWBOX, STAR_PATH } from "./redline-shapes";

/**
 * Brandийн тэмдэг: улаан шугам, түүнийг огтолж гарсан 4 хошуут од.
 * Одны эргэн тойронд шугам тасарна — "шугамаа давах" санаа.
 * Өнгийг эцэг элемент `text-*` классаар өгнө (currentColor).
 */
export function RedlineMark({ className }: { className?: string }) {
  // Нэг хуудсан дээр олон тэмдэг зэрэг байхад mask id давхцахгүй байх
  const maskId = useId();

  return (
    <svg
      viewBox={MARK_VIEWBOX}
      className={className}
      aria-hidden
      focusable="false"
    >
      <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width="1200" height="500">
        <rect width="1200" height="500" fill="#fff" />
        <path
          d={STAR_PATH}
          fill="#000"
          stroke="#000"
          strokeWidth="24"
          strokeMiterlimit="10"
        />
      </mask>
      <rect {...MARK_BAR} fill="currentColor" mask={`url(#${maskId})`} />
      <path d={STAR_PATH} fill="currentColor" />
    </svg>
  );
}
