"use client";

import { useId, useState } from "react";
import Image from "next/image";
import { ChevronDown, ExternalLink } from "lucide-react";
import { cn } from "@/lib/cn";

export interface Store {
  id: string;
  name: string;
  city: string;
  address: string;
  phone: string;
  image: string;
  hours: { days: string; time: string }[];
  /** Дэлгэрэнгүй хэсэгт харагдах нэмэлт мэдээлэл — зогсоол, хүрэх зам гэх мэт */
  notes: string[];
}

/** Google Maps-ийн хайлтын URL — API түлхүүр шаардахгүй тул одоогоор хангалттай */
function mapsUrl(store: Store) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${store.name} ${store.address}`)}`;
}

export function StoreCard({ store }: { store: Store }) {
  const [open, setOpen] = useState(false);
  const panelId = useId();

  return (
    <article className="flex flex-col border border-line bg-ivory">
      <div className="relative aspect-[4/5] w-full sm:aspect-[4/3]">
        <Image
          src={store.image}
          alt={`${store.name} storefront`}
          fill
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className="object-cover"
        />
      </div>

      <div className="flex flex-1 flex-col p-6">
        <p className="eyebrow text-muted">{store.city}</p>
        <h2 className="mt-2 font-display text-xl font-bold tracking-tight">{store.name}</h2>
        <p className="mt-3 text-sm leading-relaxed text-muted">{store.address}</p>
        <a
          href={`tel:${store.phone.replace(/\s/g, "")}`}
          className="mt-2 text-sm underline-offset-4 hover:underline"
        >
          {store.phone}
        </a>

        <ul className="mt-5 divide-y divide-line border-y border-line text-sm">
          {store.hours.map((h) => (
            <li key={h.days} className="flex justify-between gap-4 py-2">
              <span>{h.days}</span>
              <span className="tabular-nums text-muted">{h.time}</span>
            </li>
          ))}
        </ul>

        <div className="mt-5 flex items-center justify-between gap-4">
          <a
            href={mapsUrl(store)}
            target="_blank"
            rel="noopener noreferrer"
            className="eyebrow inline-flex items-center gap-2 underline-offset-4 hover:underline"
          >
            View on map
            <ExternalLink aria-hidden className="size-3.5" />
          </a>
          <button
            type="button"
            aria-expanded={open}
            aria-controls={panelId}
            onClick={() => setOpen((v) => !v)}
            className="eyebrow inline-flex items-center gap-1 text-muted transition-colors hover:text-ink"
          >
            Details
            <ChevronDown
              aria-hidden
              className={cn(
                "size-4 transition-transform duration-500 ease-[var(--ease-out-soft)]",
                open && "rotate-180",
              )}
            />
          </button>
        </div>

        <ul
          id={panelId}
          hidden={!open}
          className="mt-4 list-disc space-y-1.5 border-t border-line pl-4 pt-4 text-sm leading-relaxed text-muted"
        >
          {store.notes.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      </div>
    </article>
  );
}
