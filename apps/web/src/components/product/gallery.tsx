"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import useEmblaCarousel from "embla-carousel-react";
import { Maximize2 } from "lucide-react";
import { cn } from "@/lib/cn";
import { Lightbox } from "./lightbox";

/**
 * Барааны зургийн галерей.
 * Нэг DOM мод: утсан дээр Embla хэвтээ карусель, lg-ээс дээш Embla идэвхгүй
 * болж зургууд босоо жагсана — зургийг хоёр удаа ачаалахгүй.
 */
export function Gallery({ images, name }: { images: string[]; name: string }) {
  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: "start",
    breakpoints: { "(min-width: 1024px)": { active: false } },
  });
  const [selected, setSelected] = useState(0);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const count = images.length;

  useEffect(() => {
    if (!emblaApi) return;
    const onSelect = () => setSelected(emblaApi.selectedScrollSnap());
    emblaApi.on("select", onSelect);
    onSelect();
    return () => {
      emblaApi.off("select", onSelect);
    };
  }, [emblaApi]);

  const scrollTo = useCallback((index: number) => emblaApi?.scrollTo(index), [emblaApi]);

  return (
    <>
      {/* Утсан дээр хажуугийн зайг давж бүтэн өргөнөөр харагдана */}
      <div className="relative -mx-5 md:-mx-8 lg:mx-0">
        <div ref={emblaRef} className="overflow-hidden">
          <div className="flex touch-pan-y lg:flex-col lg:gap-4">
            {images.map((src, i) => (
              <button
                key={src}
                type="button"
                onClick={() => setLightboxIndex(i)}
                aria-label={`${name} — enlarge image ${i + 1}`}
                className="group relative aspect-[3/4] min-w-0 flex-[0_0_100%] overflow-hidden bg-line/40 lg:cursor-zoom-in"
              >
                <Image
                  src={src}
                  alt={`${name} — image ${i + 1}`}
                  fill
                  sizes="(min-width: 1024px) 58vw, 100vw"
                  priority={i === 0}
                  className="object-cover transition-transform duration-700 ease-[var(--ease-out-soft)] lg:group-hover:scale-[1.02]"
                />
                {/* Desktop: hover дээр томруулах тэмдэг — зураг дарагдана гэдгийг ойлгуулна */}
                <span
                  aria-hidden
                  className="absolute bottom-4 right-4 hidden size-10 items-center justify-center bg-ivory/90 text-ink opacity-0 backdrop-blur-sm transition-opacity duration-500 ease-[var(--ease-out-soft)] group-hover:opacity-100 group-focus-visible:opacity-100 lg:flex"
                >
                  <Maximize2 className="size-4" />
                </span>
              </button>
            ))}
          </div>
        </div>

        {count > 1 && (
          <>
            {/* Утсан дээрх тоолуур — зургийн буланд, гүйлгэхэд шинэчлэгдэнэ */}
            <p
              aria-live="polite"
              className="eyebrow pointer-events-none absolute right-5 top-4 bg-ivory/90 px-2 py-1 tabular-nums backdrop-blur-sm md:right-8 lg:hidden"
            >
              {selected + 1} / {count}
            </p>

            <div
              role="tablist"
              aria-label="Images"
              className="mt-4 flex justify-center gap-1.5 lg:hidden"
            >
              {images.map((src, i) => (
                <button
                  key={src}
                  type="button"
                  role="tab"
                  aria-selected={i === selected}
                  aria-label={`Image ${i + 1}`}
                  onClick={() => scrollTo(i)}
                  className="flex h-8 items-center px-0.5"
                >
                  <span
                    className={cn(
                      "block h-0.5 transition-[width,background-color] duration-500 ease-[var(--ease-out-soft)]",
                      i === selected ? "w-6 bg-ink" : "w-3 bg-line-strong",
                    )}
                  />
                </button>
              ))}
            </div>
          </>
        )}
      </div>

      {lightboxIndex !== null && (
        <Lightbox
          images={images}
          name={name}
          index={lightboxIndex}
          onIndexChange={setLightboxIndex}
          onClose={() => setLightboxIndex(null)}
        />
      )}
    </>
  );
}
