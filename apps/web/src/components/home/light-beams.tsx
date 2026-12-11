"use client";

import { useEffect, useRef } from "react";
import { STAR_PATH } from "@/components/brand/redline-shapes";
import { beamState, gutter, verticalProgress } from "@/lib/beam-geometry";

/**
 * Scroll хийхэд гүйдэг гэрлийн шугам (brandbook §5).
 * Хэсгийн зааг бүр дээр (`[data-beam-anchor]`) дэлгэцийг хөндлөн огтолсон
 * цагаан-ivory гол шугам + улаан туяа; зүүн захад босоо шугам, үзүүрт нь од.
 *
 * Бүх байрлалыг DOM дээр шууд (style) бичнэ — scroll бүрт React render хийвэл
 * хуудас эвдэрнэ. `prefers-reduced-motion` үед бүх шугам анхнаасаа бүтэн.
 */
export function LightBeams() {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let beams: { element: HTMLElement; top: number }[] = [];
    let rails: { element: HTMLElement; top: number; height: number }[] = [];
    let rider: HTMLElement | null = null;
    let frame = 0;

    const build = () => {
      const anchors = [...document.querySelectorAll<HTMLElement>("[data-beam-anchor]")];
      if (anchors.length === 0) return;

      const left = gutter(document.documentElement.clientWidth);
      const tops = anchors.map(
        (anchor) => anchor.getBoundingClientRect().bottom + window.scrollY,
      );

      host.style.height = `${document.body.scrollHeight}px`;
      host.innerHTML =
        tops
          .map((top, index) => {
            const beam =
              index > 0
                ? `<i class="rl-beam" style="top:${top}px"><i class="rl-glow"></i><i class="rl-core"></i></i>`
                : "";
            const next = tops[index + 1];
            if (next === undefined) return beam;
            const railTop = top + (index ? 34 : 14);
            const height = Math.max(0, next - top - (index ? 68 : 48));
            return `${beam}<i class="rl-rail" style="left:${left}px;top:${railTop}px;height:${height}px"><i class="rl-glow"></i><i class="rl-core"></i></i>`;
          })
          .join("") +
        `<svg class="rl-rider" viewBox="590 16 287 461" style="left:${left}px"><path d="${STAR_PATH}"/></svg>`;

      beams = [...host.querySelectorAll<HTMLElement>(".rl-beam")].map((element) => ({
        element,
        top: parseFloat(element.style.top),
      }));
      rails = [...host.querySelectorAll<HTMLElement>(".rl-rail")].map((element) => ({
        element,
        top: parseFloat(element.style.top),
        height: parseFloat(element.style.height),
      }));
      rider = host.querySelector(".rl-rider");
      draw();
    };

    const draw = () => {
      frame = 0;
      const viewportHeight = window.innerHeight;
      const scrollY = window.scrollY;
      // Хуудасны ёроолд бүх шугам бүрэн зурагдсан байна
      const atEnd = scrollY + viewportHeight >= document.body.scrollHeight - 4;
      const frozen = still || atEnd;

      for (const beam of beams) {
        const { rotate, progress } = beamState(beam.top, scrollY, viewportHeight, frozen);
        beam.element.style.transform = `rotate(${rotate}deg)`;
        beam.element.style.clipPath = `inset(0 ${(1 - progress) * 100}% 0 0)`;
        beam.element.style.opacity = progress > 0 ? "1" : "0";
      }

      let tip: number | null = null;
      for (const rail of rails) {
        const progress = verticalProgress(
          rail.top,
          rail.height,
          scrollY,
          viewportHeight,
          frozen,
        );
        rail.element.style.transform = `scaleY(${progress})`;
        if (progress > 0 && (progress < 1 || tip === null)) {
          tip = rail.top + progress * rail.height;
        }
      }

      if (rider) {
        const visible = tip !== null && !frozen;
        rider.style.display = visible ? "" : "none";
        if (visible && tip !== null) {
          rider.style.top = `${tip}px`;
          rider.style.transform = `rotate(${(scrollY * 0.35) % 360}deg)`;
        }
      }
    };

    const schedule = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(draw);
    };

    let rebuildTimer = 0;
    const observer = new ResizeObserver(() => {
      window.clearTimeout(rebuildTimer);
      rebuildTimer = window.setTimeout(build, 120);
    });

    build();
    observer.observe(document.body);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);

    return () => {
      observer.disconnect();
      window.clearTimeout(rebuildTimer);
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  return (
    <div
      ref={hostRef}
      className="pointer-events-none absolute inset-x-0 top-0 z-30 overflow-hidden"
      aria-hidden
    />
  );
}
