"use client";

import { useEffect, useState } from "react";
import { RedlineWordmark } from "@/components/brand/redline-wordmark";
import { MARK_BAR, MARK_VIEWBOX, STAR_PATH } from "@/components/brand/redline-shapes";
import { site } from "@/lib/site";

const SESSION_KEY = "redline.loaded";
/** Анимаци (0.7 + 1.2 сек) дуусаад бүдгэрч дуусах хүртэл */
const TOTAL_MS = 3000;

/**
 * Брэндийн ачаалах дэлгэц (brandbook §3).
 * Шугам татагдана → од 2/3 цэгт зогсоно → REDLINE → CROSS THE LINE.
 *
 * SSR-д юу ч гаргахгүй: hydration зөрчилгүй, LCP-д нөлөөлөхгүй.
 * Нэг session-д нэг л удаа — хуудас бүр дээр 3 секунд хүлээлгэхгүй.
 */
export function BrandLoader() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    try {
      if (window.sessionStorage.getItem(SESSION_KEY)) return;
      window.sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      // Storage боломжгүй бол loader-ыг огт үзүүлэхгүй — дахин давтагдах эрсдэлтэй
      return;
    }
    // Хоёулаа setTimeout — rAF нь нуугдсан табад зогсдог тул асаах/унтраах
    // хоёр нь салж, хэрэглэгч табаа нээхэд splash хожуу гарах эрсдэлтэй.
    const show = window.setTimeout(() => setVisible(true), 0);
    const hide = window.setTimeout(() => setVisible(false), TOTAL_MS);
    return () => {
      window.clearTimeout(show);
      window.clearTimeout(hide);
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center gap-7 bg-ivory [animation:rl-out_0.5s_ease_2.5s_forwards]"
      aria-hidden
    >
      <svg viewBox={MARK_VIEWBOX} className="w-[min(26rem,70vw)] overflow-visible">
        <mask id="rl-loader-cut" maskUnits="userSpaceOnUse" x="0" y="0" width="1200" height="500">
          <rect width="1200" height="500" fill="#fff" />
          <path
            d={STAR_PATH}
            stroke="#000"
            strokeWidth="24"
            strokeMiterlimit="10"
            className="origin-center [animation:rl-star_1.2s_cubic-bezier(0.2,0.7,0.2,1)_0.35s_both] [transform-box:fill-box]"
          />
        </mask>
        <rect
          {...MARK_BAR}
          fill="var(--color-red)"
          mask="url(#rl-loader-cut)"
          className="origin-left [animation:rl-line_0.7s_cubic-bezier(0.7,0,0.2,1)_both] [transform-box:fill-box]"
        />
        <path
          d={STAR_PATH}
          fill="var(--color-red)"
          className="origin-center [animation:rl-star_1.2s_cubic-bezier(0.2,0.7,0.2,1)_0.35s_both] [transform-box:fill-box]"
        />
      </svg>

      <RedlineWordmark
        className="w-[min(26rem,70vw)] text-ink opacity-0 [animation:rl-up_0.5s_ease_1.35s_forwards]"
        label={site.name}
      />

      <p className="font-display text-[13px] font-extrabold uppercase tracking-[0.3em] opacity-0 [animation:rl-up_0.5s_ease_1.6s_forwards]">
        {site.tagline}
      </p>
    </div>
  );
}
