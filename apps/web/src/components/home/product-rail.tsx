"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Product } from "@/lib/types";
import { ProductCard } from "@/components/product/product-card";

/**
 * Хэвтээ гүйдэг барааны эгнээ.
 *
 * Mockup-тай адил дэлгэцийн ирмэг хүртэл сунана, картууд 8px зайтай, 4 нь
 * багтана. Mockup-ийн `margin-inline: calc(50% - 50vw)` эндээс ХАСАГДСАН:
 * тэнд эгнээ нь хязгаарлагдсан `.wrap` дотор байдаг тул хэрэгтэй байсан,
 * бидний эгнээний эцэг аль хэдийн бүтэн өргөнтэй. `100vw` нь scrollbar-ыг
 * оруулж тооцдог тул хэвтээ халилт үүсгэж, hero-гийн текстийг ирмэг рүү
 * шахаж байсан.
 * Хөтчийн scrollbar-ыг нууж, оронд нь доороо чирж болох улаан зураас.
 */
export function ProductRail({
  products,
  eyebrow,
  title,
  href,
  viewAllLabel,
}: {
  products: Product[];
  eyebrow?: string;
  title: string;
  href?: string;
  /** Эгнээний төгсгөлийн хавтангийн текст — "All knitwear" */
  viewAllLabel?: string;
}) {
  const railRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [thumb, setThumb] = useState({ width: 25, left: 0 });

  // Явцын зураасыг scroll-той уялдуулна — ResizeObserver нь карт ачаалагдаж
  // өргөн өөрчлөгдөхөд дахин тооцно.
  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;
    const update = () => {
      const visible = Math.min(1, rail.clientWidth / rail.scrollWidth);
      const max = rail.scrollWidth - rail.clientWidth;
      setThumb({
        width: visible * 100,
        left: max > 0 ? (rail.scrollLeft / max) * (1 - visible) * 100 : 0,
      });
    };
    const observer = new ResizeObserver(update);
    observer.observe(rail);
    rail.addEventListener("scroll", update, { passive: true });
    update();
    return () => {
      observer.disconnect();
      rail.removeEventListener("scroll", update);
    };
  }, []);

  const seek = useCallback((clientX: number) => {
    const rail = railRef.current;
    const track = trackRef.current;
    if (!rail || !track) return;
    const box = track.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (clientX - box.left) / box.width));
    rail.scrollTo({ left: ratio * (rail.scrollWidth - rail.clientWidth) });
  }, []);

  return (
    <div>
      <div className="container-page mb-5 flex flex-wrap items-end justify-between gap-3">
        <h2 className="h text-[clamp(1.875rem,3.6vw,3rem)]">
          {title}
          <sup>({String(products.length).padStart(2, "0")})</sup>
        </h2>
        {eyebrow && <p className="kick mb-1.5">{eyebrow}</p>}
      </div>

      <div
        ref={railRef}
        className="grid snap-x snap-mandatory grid-flow-col gap-2 overflow-x-auto px-2 [scroll-padding-inline:0.5rem] [grid-auto-columns:calc((100%-3.5rem)/2)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:[grid-auto-columns:calc((100%-2.5rem)/3)] lg:[grid-auto-columns:calc((100%-2.5rem)/4)]"
      >
        {products.map((product, index) => (
          <ProductCard
            key={product.id}
            product={product}
            priority={index < 2}
            showPrice={false}
            className="snap-start"
          />
        ))}

        {href && (
          <Link
            href={href}
            className="flex aspect-[4/5] snap-start flex-col items-center justify-center gap-3 bg-blush text-[15px] font-medium uppercase tracking-[0.04em] text-ink underline underline-offset-4 transition-colors duration-300 hover:bg-red hover:text-ivory"
          >
            <span>{viewAllLabel ?? `All ${title.toLowerCase()}`}</span>
            <ArrowRight className="size-7" strokeWidth={1.6} aria-hidden />
          </Link>
        )}
      </div>

      {/* Чирж болох явцын зураас — хөтчийн scrollbar-ыг орлоно */}
      <div
        ref={trackRef}
        aria-hidden
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          seek(event.clientX);
        }}
        onPointerMove={(event) => {
          if (event.currentTarget.hasPointerCapture(event.pointerId)) seek(event.clientX);
        }}
        className="relative mx-auto mt-3.5 h-[18px] w-[min(13.75rem,50%)] cursor-pointer touch-none"
      >
        <span className="absolute inset-x-0 top-2 h-px bg-line" />
        <span
          className="absolute top-[7px] h-[3px] rounded-sm bg-red transition-[left] duration-300"
          style={{ width: `${thumb.width}%`, left: `${thumb.left}%` }}
        />
      </div>
    </div>
  );
}
