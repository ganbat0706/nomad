"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { WORDMARK_LETTERS, WORDMARK_VIEWBOX_TALL } from "./redline-shapes";

/**
 * Хөлийн дэлгэцийн өргөнтэй REDLINE (mockup §giant).
 *
 * Хуудасны төгсгөлд харагдмагц үсэг бүр доороос гарч, зүүнээс баруун тийш
 * илчлэгдэнэ — `--i` индекс бүрт 0.16 секундын хоцролт. Харагдахаа болиход
 * дахин нуугдаж, буцаж ирэхэд дахин тоглоно (mockup-тай адил).
 */
export function GiantWordmark({ label }: { label: string }) {
  const hostRef = useRef<SVGSVGElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const frame = window.requestAnimationFrame(() => setShown(true));
      return () => window.cancelAnimationFrame(frame);
    }
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => setShown(entry.isIntersecting)),
      { threshold: 0.35 },
    );
    observer.observe(host);
    // Observer ямар нэг шалтгаанаар ажиллаагүй бол тэмдэг далд үлдэх ёсгүй
    const fallback = window.setTimeout(() => setShown(true), 1500);
    return () => {
      observer.disconnect();
      window.clearTimeout(fallback);
    };
  }, []);

  return (
    <svg
      ref={hostRef}
      viewBox={WORDMARK_VIEWBOX_TALL}
      role="img"
      aria-label={label}
      // Scroll-ын улаан шугам энд ирж дуусна (light-beams.tsx)
      data-flow-end
      className={cn("rl-giant mb-3 mt-8 block w-full overflow-visible text-red", shown && "go")}
    >
      <g fill="currentColor">
        {WORDMARK_LETTERS.map((d, index) => (
          <path
            key={d.slice(0, 24)}
            className="rl-lt"
            style={{ "--i": index } as React.CSSProperties}
            fillRule="evenodd"
            d={d}
          />
        ))}
      </g>
    </svg>
  );
}
