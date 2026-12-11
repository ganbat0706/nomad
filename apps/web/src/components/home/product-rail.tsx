"use client";

import useEmblaCarousel from "embla-carousel-react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import type { Product } from "@/lib/types";
import { ProductCard } from "@/components/product/product-card";
import { cn } from "@/lib/cn";
import { SectionHead } from "./section-head";

/**
 * Хэвтээ гүйдэг барааны эгнээ.
 * - Утсан дээр баруун ирмэг хүртэл задарна: дараагийн карт хэсэгчлэн
 *   харагдаж "цааш байна" гэдгийг хэлнэ.
 * - Ирмэгийн бүдгэрэл зөвхөн тэр зүгт гүйлгэх боломжтой үед гарна.
 * - Сум товч толгойн холбоосын мөрөнд (утсанд гарчиг бүтэн өргөнтэй үлдэнэ),
 *   доор нь нэг пикселийн явцын шугам.
 */
export function ProductRail({
  products,
  eyebrow,
  title,
  count,
  href,
}: {
  products: Product[];
  eyebrow?: string;
  title: string;
  count?: number;
  href?: string;
}) {
  const [emblaRef, embla] = useEmblaCarousel({
    align: "start",
    containScroll: "trimSnaps",
    dragFree: true,
  });
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);
  // Явцын шугамын "эрхий": өргөн = харагдах хэсгийн хувь, байрлал = гүйлгэсэн хувь
  const [thumb, setThumb] = useState({ size: 0.25, offset: 0 });

  // Галерейтэй ижил загвар: шинэчлэгч effect дотор, Embla-гийн үйл явдлаас л дуудагдана
  useEffect(() => {
    if (!embla) return;
    const update = () => {
      setCanPrev(embla.canScrollPrev());
      setCanNext(embla.canScrollNext());
      const viewport = embla.rootNode().clientWidth;
      const content = embla.containerNode().scrollWidth;
      const size = content > 0 ? Math.min(1, viewport / content) : 1;
      const progress = Math.min(1, Math.max(0, embla.scrollProgress()));
      setThumb({ size, offset: progress * (1 - size) });
    };
    embla.on("select", update).on("scroll", update).on("reInit", update);
    update();
    return () => {
      embla.off("select", update).off("scroll", update).off("reInit", update);
    };
  }, [embla]);

  return (
    <div>
      <SectionHead
        eyebrow={eyebrow}
        title={title}
        count={count}
        href={href}
        className="mb-8 md:mb-10"
        aside={
          <div className="flex shrink-0 gap-px bg-line-strong">
            <RailButton label="Previous products" disabled={!canPrev} onClick={() => embla?.scrollPrev()}>
              <ArrowLeft className="size-4" strokeWidth={1.5} />
            </RailButton>
            <RailButton label="Next products" disabled={!canNext} onClick={() => embla?.scrollNext()}>
              <ArrowRight className="size-4" strokeWidth={1.5} />
            </RailButton>
          </div>
        }
      />

      <div
        ref={emblaRef}
        className={cn(
          "-mr-5 overflow-hidden md:-mr-8 xl:-mr-12",
          canPrev && "mask-l-from-94%",
          canNext && "mask-r-from-88%",
        )}
      >
        <div className="flex touch-pan-y gap-4 pr-5 md:gap-6 md:pr-8 xl:pr-12">
          {products.map((product) => (
            <div
              key={product.id}
              className="min-w-0 shrink-0 basis-[70%] sm:basis-[44%] lg:basis-[31%] xl:basis-[23.5%]"
            >
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      </div>

      {/* Явцын шугам — хэр хол гүйлгэснийг хэлнэ; бүгд багтаж байвал бүтэн дүүрнэ */}
      <div className="relative mt-8 h-px w-full bg-line" aria-hidden>
        <div
          className="absolute inset-y-0 left-0 w-full origin-left bg-ink transition-transform duration-200 ease-out"
          style={{ transform: `translateX(${thumb.offset * 100}%) scaleX(${thumb.size})` }}
        />
      </div>
    </div>
  );
}

function RailButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="flex size-11 items-center justify-center bg-ivory text-ink transition-colors duration-300 hover:bg-ink hover:text-ivory disabled:cursor-default disabled:text-muted/60 disabled:hover:bg-ivory disabled:hover:text-muted/60"
    >
      {children}
    </button>
  );
}
