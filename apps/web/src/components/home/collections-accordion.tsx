"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { cn } from "@/lib/cn";

const unsplash = (id: string, width: number) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${width}&q=75`;

/** Mockup §Collections — улирал тус бүр нэг панел, сүүлийнх нь анхнаасаа нээлттэй */
const COLLECTIONS = [
  {
    season: "SS26",
    name: "Spring",
    description: "Light layers and soft knits for the thaw.",
    image: "1503341504253-dff4815485f1",
    looks: ["1620799140408-edc6dcb6d633", "1529720317453-c8da503f2051", "1467043237213-65f2da53396f"],
    lookCount: 12,
    href: "/collections/knitwear",
  },
  {
    season: "SS26",
    name: "Summer",
    description: "Heavy tees and wide cargos for long days.",
    image: "1521572163474-6864f9cf17ab",
    looks: ["1606107557195-0e29a4b5b4aa", "1551232864-3f0890e580d9", "1578587018452-892bacefd3f2"],
    lookCount: 10,
    href: "/collections/t-shirts",
  },
  {
    season: "FW26",
    name: "Autumn",
    description: "Work jackets, denim and wool for the first cold.",
    image: "1576566588028-4147f3842f27",
    looks: ["1527719327859-c6ce80353573", "1603252109303-2751441dd157", "1434389677669-e08b4cac3105"],
    lookCount: 14,
    href: "/collections/pants",
  },
  {
    season: "FW26",
    name: "Winter",
    description: "Built for the cold. Down, cashmere and heavy fleece.",
    image: "1551488831-00ddcb6c6bd3",
    looks: ["1588117305388-c2631a279f82", "1626497764746-6dc36546b388", "1581655353564-df123a1eb820"],
    lookCount: 16,
    href: "/collections/outerwear",
  },
];

/**
 * Хэвтээ тэлдэг цуглуулгын панелууд. Хаалттай панел нь босоо бичигтэй нарийн
 * баганa; нээгдэхэд 5 дахин өргөсөж, доторх мэдээлэл гарч ирнэ.
 *
 * Хулганатай төхөөрөмж дээр дээгүүр нь өнгөрөхөд нээгдэнэ, бусад тохиолдолд
 * товшилт/Enter — touch дээр hover байхгүй тул дарж нээнэ.
 */
export function CollectionsAccordion() {
  const [open, setOpen] = useState(COLLECTIONS.length - 1);

  return (
    <section className="pb-10" aria-label="Collections">
      <div className="container-page mb-5 flex flex-wrap items-end justify-between gap-3">
        <h2 className="h text-[clamp(1.875rem,3.6vw,3rem)]">
          Collections
          <sup>({String(COLLECTIONS.length).padStart(2, "0")})</sup>
        </h2>
        <p className="kick mb-1.5">SS26 · FW26</p>
      </div>

      <div className="flex h-[clamp(30rem,72vh,45rem)] gap-1 px-1">
        {COLLECTIONS.map((collection, index) => {
          const active = index === open;
          return (
            <section
              key={collection.name}
              aria-label={`${collection.season} · ${collection.name}`}
              onPointerEnter={(event) => {
                if (event.pointerType === "mouse") setOpen(index);
              }}
              className={cn(
                "group relative min-w-0 flex-1 basis-0 overflow-hidden bg-charcoal text-ivory",
                "transition-[flex-grow] duration-700 ease-[cubic-bezier(.65,0,.25,1)]",
                active ? "grow-[5] cursor-default" : "cursor-pointer",
              )}
            >
              <Image
                src={unsplash(collection.image, 1400)}
                alt=""
                fill
                sizes={active ? "60vw" : "15vw"}
                className={cn(
                  "object-cover transition-transform duration-[1200ms]",
                  !active && "group-hover:scale-[1.04]",
                )}
              />
              <span aria-hidden className="absolute inset-0 bg-ink/[0.32]" />

              {!active && (
                <button
                  type="button"
                  onClick={() => setOpen(index)}
                  aria-expanded={false}
                  className="absolute inset-0 z-[32] cursor-pointer"
                >
                  <span className="sr-only">
                    Open {collection.season} · {collection.name}
                  </span>
                </button>
              )}

              {/* Хаалттай үед босоо бичиг — нарийн баганад нэр багтаана */}
              <span
                className={cn(
                  "absolute bottom-7 left-1/2 z-[31] -translate-x-1/2 rotate-180 whitespace-nowrap text-sm font-medium uppercase tracking-[0.14em] [writing-mode:vertical-rl]",
                  "transition-opacity duration-[250ms]",
                  active && "opacity-0",
                )}
              >
                {collection.season} · {collection.name}
              </span>

              <div
                className={cn(
                  "absolute inset-x-[clamp(1rem,3vw,2.5rem)] bottom-[clamp(1.25rem,4vw,2.75rem)] z-[31] grid justify-items-start gap-3",
                  "transition-[opacity,transform] duration-300",
                  active
                    ? "pointer-events-auto translate-y-0 opacity-100 delay-[350ms]"
                    : "pointer-events-none translate-y-3 opacity-0",
                )}
              >
                <span className="eyebrow">
                  {collection.season} · {collection.lookCount} looks
                </span>
                <h3 className="h text-[clamp(1.875rem,4.4vw,4rem)]">{collection.name}</h3>
                <p className="m-0 max-w-[26rem] text-[15px]">{collection.description}</p>
                <div className="flex gap-1.5">
                  {collection.looks.map((look) => (
                    <span key={look} className="relative block h-20 w-16 overflow-hidden">
                      <Image
                        src={unsplash(look, 200)}
                        alt=""
                        fill
                        sizes="64px"
                        className="object-cover"
                      />
                    </span>
                  ))}
                </div>
                <Link
                  href={collection.href}
                  tabIndex={active ? undefined : -1}
                  className="border-b-2 border-ivory pb-1.5 text-base font-medium uppercase leading-none tracking-[0.06em] transition-colors duration-300 hover:border-red hover:text-white"
                >
                  View collection
                </Link>
              </div>
            </section>
          );
        })}
      </div>
    </section>
  );
}
