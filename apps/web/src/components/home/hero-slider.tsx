"use client";

import Image from "next/image";
import useEmblaCarousel from "embla-carousel-react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { ButtonLink } from "@/components/ui/button";
import { cn } from "@/lib/cn";

/** Brandbook §5: 3 слайд, автоматаар солигдоно, сум ба цэгээр удирдана */
const SLIDES = [
  {
    eyebrow: "FW26 · [TBD]",
    title: "Cross the line.",
    image:
      "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&w=2000&q=80",
    primary: { href: "/collections/new-arrivals", label: "New arrivals" },
    secondary: { href: "/collections", label: "All products" },
  },
  {
    eyebrow: "New collection",
    title: "Built for the cold.",
    image:
      "https://images.unsplash.com/photo-1551488831-00ddcb6c6bd3?auto=format&fit=crop&w=2000&q=80",
    primary: { href: "/collections/outerwear", label: "Shop outerwear" },
    secondary: { href: "/collections/knitwear", label: "Knitwear" },
  },
  {
    eyebrow: "REDLINE Members",
    title: "The line that connects us.",
    image:
      "https://images.unsplash.com/photo-1503341504253-dff4815485f1?auto=format&fit=crop&w=2000&q=80",
    primary: { href: "/#members", label: "Become a member" },
    secondary: { href: "/about", label: "Learn more" },
  },
];

const AUTOPLAY_MS = 6000;

export function HeroSlider() {
  const [emblaRef, embla] = useEmblaCarousel({ loop: true });
  const [selected, setSelected] = useState(0);
  // WCAG 2.2.2: 5 сек-ээс урт автомат хөдөлгөөнийг зогсоох арга байх ёстой.
  // Hover/focus үед түр зогсоно, товчоор бүрмөсөн зогсооно.
  const [paused, setPaused] = useState(false);
  const [stopped, setStopped] = useState(false);

  useEffect(() => {
    if (!embla) return;
    const update = () => setSelected(embla.selectedScrollSnap());
    embla.on("select", update).on("reInit", update);
    update();
    return () => {
      embla.off("select", update).off("reInit", update);
    };
  }, [embla]);

  // Хөдөлгөөн багасгах тохиргоотой хэрэглэгчид слайд өөрөө солигдохгүй
  useEffect(() => {
    if (!embla || paused || stopped) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => embla.scrollNext(), AUTOPLAY_MS);
    return () => window.clearInterval(timer);
  }, [embla, paused, stopped]);

  const scrollTo = useCallback((index: number) => embla?.scrollTo(index), [embla]);

  return (
    <section
      className="relative bg-charcoal text-ivory"
      aria-roledescription="carousel"
      aria-label="Featured campaigns"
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
                {/* Текст уншигдах ёстой — brandbook-ийн "градиентгүй" дүрмийн цорын ганц үл хамаарах зүйл */}
                <div className="absolute inset-0 bg-ink/40" aria-hidden />

                <div className="container-page absolute inset-x-0 bottom-0 grid justify-items-start gap-4 pb-16">
                  <span className="eyebrow">{slide.eyebrow}</span>
                  {index === 0 ? (
                    <h1 className="h text-[clamp(2.5rem,6.4vw,6rem)]">{slide.title}</h1>
                  ) : (
                    <p className="h text-[clamp(2.5rem,6.4vw,6rem)]">{slide.title}</p>
                  )}
                  <div className="mt-2 flex flex-wrap gap-3">
                    <ButtonLink href={slide.primary.href} variant="light">
                      {slide.primary.label}
                    </ButtonLink>
                    <ButtonLink
                      href={slide.secondary.href}
                      variant="outline"
                      className="border-ivory text-ivory hover:bg-ivory hover:text-ink"
                    >
                      {slide.secondary.label}
                    </ButtonLink>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="absolute bottom-5 right-4 flex items-center gap-2 md:right-8 xl:right-12">
        <SliderButton label="Previous slide" onClick={() => embla?.scrollPrev()}>
          <ChevronLeft className="h-[18px] w-[18px]" strokeWidth={2} aria-hidden="true" />
        </SliderButton>
        <span className="flex gap-1.5">
          {SLIDES.map((slide, index) => (
            <button
              key={slide.title}
              type="button"
              aria-label={`Slide ${index + 1}`}
              aria-current={index === selected}
              onClick={() => scrollTo(index)}
              className={cn(
                "h-2.5 rounded-full transition-[width,background-color] duration-300",
                index === selected ? "w-6 bg-ivory" : "w-2.5 bg-ivory/45",
              )}
            />
          ))}
        </span>
        <SliderButton label="Next slide" onClick={() => embla?.scrollNext()}>
          <ChevronRight className="h-[18px] w-[18px]" strokeWidth={2} aria-hidden="true" />
        </SliderButton>
        <SliderButton
          label={stopped ? "Start slideshow" : "Stop slideshow"}
          onClick={() => setStopped((current) => !current)}
        >
          {stopped ? (
            <Play className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
          ) : (
            <Pause className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
          )}
        </SliderButton>
      </div>
    </section>
  );
}

function SliderButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-ivory transition-colors duration-300 hover:bg-ivory hover:text-ink"
    >
      {children}
    </button>
  );
}
