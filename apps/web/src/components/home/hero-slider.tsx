"use client";

import Image from "next/image";
import Link from "next/link";
import useEmblaCarousel from "embla-carousel-react";
import { useCallback, useEffect, useState } from "react";
import { cn } from "@/lib/cn";

/** Нэг слайд хэдэн секунд харагдах вэ — сегмент зураасны дүүрэх хугацаа ч мөн энэ */
const SLIDE_MS = 5000;

const SLIDES = [
  {
    eyebrow: "FW26 · Cross the line.",
    title: "Cross the line.",
    image:
      "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&w=1800&q=75",
    links: [
      { href: "/collections/new-arrivals", label: "New arrivals" },
      { href: "/collections", label: "All products" },
    ],
  },
  {
    eyebrow: "New collection",
    title: "Built for the cold.",
    image:
      "https://images.unsplash.com/photo-1551488831-00ddcb6c6bd3?auto=format&fit=crop&w=1800&q=75",
    links: [
      { href: "/collections/outerwear", label: "Shop outerwear" },
      { href: "/collections/knitwear", label: "Knitwear" },
    ],
  },
  {
    eyebrow: "REDLINE Members",
    title: "The line that connects us.",
    image:
      "https://images.unsplash.com/photo-1503341504253-dff4815485f1?auto=format&fit=crop&w=1800&q=75",
    links: [
      { href: "/#newsletter", label: "Become a member" },
      { href: "/about", label: "Learn more" },
    ],
  },
];

export function HeroSlider() {
  const [emblaRef, embla] = useEmblaCarousel({ loop: true });
  const [selected, setSelected] = useState(0);
  // Хөдөлгөөн багасгах тохиргоотой хэрэглэгчид слайд өөрөө солигдохгүй,
  // сегмент зураас нь бүтэн дүүрсэн хэвээр зогсоно.
  const [still, setStill] = useState(false);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduced) return;
    const frame = window.requestAnimationFrame(() => setStill(true));
    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (!embla) return;
    const update = () => setSelected(embla.selectedScrollSnap());
    embla.on("select", update).on("reInit", update);
    update();
    return () => {
      embla.off("select", update).off("reInit", update);
    };
  }, [embla]);

  useEffect(() => {
    if (!embla || still || paused) return;
    const timer = window.setInterval(() => embla.scrollNext(), SLIDE_MS);
    return () => window.clearInterval(timer);
  }, [embla, still, paused]);

  const scrollTo = useCallback((index: number) => embla?.scrollTo(index), [embla]);

  return (
    <section
      className="relative bg-charcoal text-ivory"
      aria-roledescription="carousel"
      aria-label="Featured campaign"
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setPaused(false);
      }}
    >
      <div ref={emblaRef} className="overflow-hidden">
        <div className="flex">
          {SLIDES.map((slide, index) => (
            <div
              key={slide.title}
              className="relative flex min-w-0 flex-[0_0_100%] items-end"
              role="group"
              aria-roledescription="slide"
              aria-label={`${index + 1} of ${SLIDES.length}`}
            >
              <div className="relative min-h-[clamp(30rem,72vh,45rem)] w-full">
                <Image
                  src={slide.image}
                  alt=""
                  fill
                  priority={index === 0}
                  sizes="100vw"
                  className="object-cover"
                />
                {/* Текст уншигдах ёстой — зургийн дээрх тайван хар бүрхүүл */}
                <div className="absolute inset-0 bg-ink/28" aria-hidden />

                <div className="container-page absolute inset-x-0 bottom-0 grid justify-items-start gap-3.5 pb-16">
                  <span className="eyebrow">{slide.eyebrow}</span>
                  {index === 0 ? (
                    <h1 className="h text-[clamp(2.5rem,6.4vw,6rem)]">{slide.title}</h1>
                  ) : (
                    <p className="h text-[clamp(2.5rem,6.4vw,6rem)]">{slide.title}</p>
                  )}
                  <div className="mt-1 flex flex-wrap gap-7">
                    {slide.links.map((link) => (
                      <Link
                        key={link.href}
                        href={link.href}
                        className="border-b-2 border-ivory pb-1.5 text-base font-medium uppercase leading-none tracking-[0.06em] text-ivory transition-colors duration-300 hover:border-red hover:text-white"
                      >
                        {link.label}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Сегмент зураас: идэвхтэй нь улаанаар дүүрч, дүүрэхэд дараагийн слайд */}
      <div className="container-page absolute inset-x-0 bottom-[18px]">
        <div className="mx-auto flex w-[min(22.5rem,60%)] gap-2">
          {SLIDES.map((slide, index) => (
            <button
              key={slide.title}
              type="button"
              aria-label={`Slide ${index + 1}`}
              aria-current={index === selected}
              onClick={() => scrollTo(index)}
              className="relative h-[22px] flex-1"
            >
              <span
                aria-hidden
                className="absolute inset-x-0 top-[10px] h-0.5 bg-ivory/40"
              />
              <span
                aria-hidden
                key={`${index}-${selected}-${paused}`}
                className={cn(
                  "absolute left-0 top-[10px] h-0.5 bg-red",
                  index === selected
                    ? still || paused
                      ? "w-full"
                      : "w-0 [animation:rl-seg_5s_linear_forwards]"
                    : "w-0",
                )}
              />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
