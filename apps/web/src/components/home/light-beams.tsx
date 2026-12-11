"use client";

import { useEffect, useRef } from "react";
import { STAR_PATH } from "@/components/brand/redline-shapes";
import { buildFlowPath, lengthAt, TIP_RATIO } from "@/lib/flow-geometry";

/**
 * Нүүр хуудсыг нэвт туулах нэг тасралтгүй улаан шугам (mockup §flow).
 *
 * Эхний эгнээний хажуугаас эхэлж зүүн захаар доошоо, Categories-ийн дор
 * хөндлөн гарч, баруун захаар хөл хүртэл үргэлжилнэ. Scroll хийх тусам
 * зурагдаж, үзүүрт нь брэндийн од гүйнэ.
 *
 * Дөрвөн давхарга: halo → h2 → glow → core. Бүгд нэг `d`-тэй, зөвхөн
 * зузаан/тунгалаг нь өөр — ингэснээр шугам гэрэлтэж байгаа мэт харагдана.
 *
 * Байрлалыг DOM дээр шууд (style) бичнэ — scroll бүрт React render хийвэл
 * хуудас эвдэрнэ. `prefers-reduced-motion` үед шугам анхнаасаа бүтэн.
 */
export function LightBeams() {
  const hostRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = hostRef.current;
    if (!svg) return;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const layers = [...svg.querySelectorAll<SVGPathElement>("path.rl-layer")];
    const core = svg.querySelector<SVGPathElement>("path.rl-core");
    const rider = svg.querySelector<SVGGElement>("g.rl-rider");
    if (!core || !rider) return;

    let keys: [number, number][] = [];
    let total = 0;
    let drawn = 0;
    let goal = 0;
    let frame = 0;
    let rebuildTimer = 0;

    const anchorBottom = (selector: string) => {
      const node = document.querySelector(selector);
      if (!node) return 0;
      return node.getBoundingClientRect().bottom + window.scrollY;
    };

    const build = () => {
      const width = document.documentElement.clientWidth;
      const height = document.body.scrollHeight;
      const startNode = document.querySelector("[data-flow-start]");
      const endNode = document.querySelector("[data-flow-end]");
      if (!startNode || !endNode) return;

      const path = buildFlowPath({
        width,
        height,
        viewportHeight: window.innerHeight,
        startY: startNode.getBoundingClientRect().top + window.scrollY,
        crossY: anchorBottom("[data-flow-cross]") - 36,
        endY: endNode.getBoundingClientRect().top + window.scrollY - 30,
      });

      svg.setAttribute("height", String(height));
      svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
      for (const layer of layers) layer.setAttribute("d", path.d);

      total = core.getTotalLength();
      // Геометрийн урт ба SVG-ийн хэмжсэн урт зөрдөг тул түлхүүрүүдийг масштаблана
      const scale = path.length > 0 ? total / path.length : 1;
      keys = path.keys.map(([y, length]) => [y, length * scale]);

      for (const layer of layers) {
        layer.style.strokeDasharray = `${total} ${total + 10}`;
      }
      aim(true);
    };

    const aim = (jump?: boolean) => {
      const atEnd = window.scrollY + window.innerHeight >= document.body.scrollHeight - 4;
      const tip = window.scrollY + window.innerHeight * TIP_RATIO;
      goal = still || atEnd ? total : lengthAt(keys, tip, total);
      if (jump || still) drawn = goal;
      if (!frame) frame = window.requestAnimationFrame(tick);
    };

    const tick = () => {
      frame = 0;
      drawn += (goal - drawn) * 0.14;
      if (Math.abs(goal - drawn) < 0.5) drawn = goal;
      for (const layer of layers) {
        layer.style.strokeDashoffset = String(total - drawn);
      }
      if (drawn > 0 && total > 0) {
        const point = core.getPointAtLength(drawn);
        rider.style.display = still ? "none" : "";
        rider.setAttribute(
          "transform",
          `translate(${point.x} ${point.y}) rotate(${(drawn * 0.5) % 360})`,
        );
      } else {
        rider.style.display = "none";
      }
      if (drawn !== goal) frame = window.requestAnimationFrame(tick);
    };

    const onScroll = () => aim();
    const scheduleBuild = () => {
      window.clearTimeout(rebuildTimer);
      rebuildTimer = window.setTimeout(build, 120);
    };

    const observer = new ResizeObserver(scheduleBuild);
    observer.observe(document.body);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", scheduleBuild);
    // Фонт ачаалагдаж өндөр өөрчлөгдөхөд зам шилжинэ
    void document.fonts?.ready.then(scheduleBuild);
    build();

    return () => {
      observer.disconnect();
      window.clearTimeout(rebuildTimer);
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", scheduleBuild);
    };
  }, []);

  return (
    <svg
      ref={hostRef}
      className="pointer-events-none absolute inset-x-0 top-0 z-30 overflow-visible"
      aria-hidden
    >
      <path className="rl-layer rl-halo" />
      <path className="rl-layer rl-h2" />
      <path className="rl-layer rl-glow" />
      <path className="rl-layer rl-core" />
      <g className="rl-rider" style={{ display: "none" }}>
        <path d={STAR_PATH} transform="translate(-733.5 -246) scale(0.045)" />
      </g>
    </svg>
  );
}
