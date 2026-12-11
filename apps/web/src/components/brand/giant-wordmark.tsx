"use client";

import { useEffect, useRef, useState } from "react";
import { RedlineWordmark } from "./redline-wordmark";
import { cn } from "@/lib/cn";

/**
 * Хөлийн дэлгэцийн өргөнтэй REDLINE.
 *
 * Mockup: хуудасны төгсгөлд харагдмагц үгийн тэмдэг зүүнээс баруун тийш
 * илчлэгдэж, доогуур нь улаан шугам зурагдана. Эх mockup үсэг тус бүрийг
 * тусад нь хөдөлгөдөг; бидний wordmark нэг л `path` тул бүхлээр нь
 * `clip-path`-аар илчилнэ — ижил санаа, нэг элементээр.
 */
export function GiantWordmark({ label }: { label: string }) {
  const hostRef = useRef<HTMLDivElement>(null);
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
    <div ref={hostRef} data-flow-end className="mb-3 mt-8">
      <RedlineWordmark
        className={cn(
          "block w-full text-red transition-[clip-path,transform,opacity] duration-[450ms] ease-[cubic-bezier(.65,0,.25,1)]",
          shown
            ? "translate-y-0 opacity-100 [clip-path:inset(0_0_0_0)]"
            : "translate-y-6 opacity-0 [clip-path:inset(0_100%_0_0)]",
        )}
        label={label}
        preserveAspectRatio="xMidYMid meet"
      />
      {/* Үгийн тэмдгийн доогуур зурагдах улаан шугам */}
      <span
        aria-hidden
        className={cn(
          "mt-1 block h-[3px] origin-left rounded-full bg-red transition-transform duration-[1250ms] ease-[cubic-bezier(.45,0,.25,1)]",
          shown ? "scale-x-100" : "scale-x-0",
        )}
      />
    </div>
  );
}
