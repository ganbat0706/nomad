import Image from "next/image";
import Link from "next/link";
import { stores } from "@/lib/stores";

/** Google Maps-ийн хайлтын URL — API түлхүүр шаардахгүй */
function mapsUrl(name: string, address: string) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${name} ${address}`)}`;
}

/**
 * Нүүрний дэлгүүрийн хэсэг.
 *
 * Mockup: нүүрэнд нэг дэлгүүр өргөн зурагтай, мэдээлэл нь баруун талд доод
 * ирмэгт тэгшилж сууна. Үлдсэн дэлгүүрүүд хэсгийн "View all" холбоосоор
 * /stores хуудсанд бүгд харагдана.
 */
export function StoreList() {
  const [first] = stores;
  if (!first) return null;
  return <WideStore store={first} />;
}

function WideStore({ store }: { store: (typeof stores)[number] }) {
  return (
    <div className="grid items-end gap-7 md:grid-cols-[minmax(0,2fr)_minmax(15rem,1fr)]">
      <div className="relative aspect-[1263/548] overflow-hidden bg-blush">
        <Image
          src={store.image}
          alt={`${store.name} storefront`}
          fill
          sizes="(min-width: 768px) 64vw, 100vw"
          className="object-cover"
        />
      </div>
      <div className="grid content-end gap-2">
        <StoreInfo store={store} />
      </div>
    </div>
  );
}

function StoreInfo({ store }: { store: (typeof stores)[number] }) {
  return (
    <>
      <b className="text-[17px] font-medium uppercase">{store.name}</b>
      <span className="text-[15px]">{store.address}</span>
      <span className="text-sm text-muted">
        {store.hours.map((slot) => `${slot.days} ${slot.time}`).join(" · ")}
      </span>
      <Link
        href={mapsUrl(store.name, store.address)}
        target="_blank"
        rel="noreferrer"
        className="mt-1 w-fit border-b-2 border-red pb-0.5 text-sm font-medium transition-colors duration-300 hover:text-red"
      >
        Map
      </Link>
    </>
  );
}
