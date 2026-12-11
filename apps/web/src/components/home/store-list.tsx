import Image from "next/image";
import Link from "next/link";
import { stores } from "@/lib/stores";

/** Google Maps-ийн хайлтын URL — API түлхүүр шаардахгүй */
function mapsUrl(name: string, address: string) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${name} ${address}`)}`;
}

/**
 * Нүүрний дэлгүүрийн хэсэг — зураг, нэр, хаяг, цагийн хуваарь, газрын зураг.
 * Дэлгэрэнгүй (утас, зогсоол) нь /stores хуудсанд.
 */
export function StoreList() {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {stores.map((store) => (
        <div key={store.id} className="grid gap-1.5 border-t-2 border-ink pt-3.5">
          <div className="relative mb-2 aspect-[3/2] overflow-hidden bg-blush">
            <Image
              src={store.image}
              alt=""
              fill
              sizes="(min-width: 1024px) 31vw, (min-width: 640px) 46vw, 92vw"
              className="object-cover"
            />
          </div>
          <b className="font-display text-[17px] font-extrabold uppercase">{store.name}</b>
          <span className="text-[15px]">{store.address}</span>
          <span className="text-sm text-muted">
            {store.hours.map((slot) => `${slot.days} ${slot.time}`).join(" · ")}
          </span>
          <Link
            href={mapsUrl(store.name, store.address)}
            target="_blank"
            rel="noreferrer"
            className="mt-1 w-fit border-b-2 border-red pb-0.5 text-sm font-semibold transition-colors duration-300 hover:text-red"
          >
            Open map
          </Link>
        </div>
      ))}
    </div>
  );
}
