import { Scissors, Truck, RotateCcw, QrCode } from "lucide-react";

const items = [
  { Icon: Scissors, title: "Made in Mongolia", body: "From the first sketch to the last stitch, in Ulaanbaatar." },
  { Icon: Truck, title: "1–2 day delivery", body: "Within Ulaanbaatar. Free on orders over 250,000₮." },
  { Icon: RotateCcw, title: "14-day returns", body: "Tags still on? We’ll exchange it, no questions asked." },
  { Icon: QrCode, title: "Pay with QPay", body: "Scan the QR with any bank app and pay on the spot." },
];

/** Дугаарласан, хайрлайнаар хуваасан 4 нүд — ангиллын сүлжээтэй нэг хэл. */
export function TrustBar() {
  return (
    <ul className="grid grid-cols-2 gap-px border-y border-line bg-line lg:grid-cols-4">
      {items.map(({ Icon, title, body }, index) => (
        <li
          key={title}
          className="flex min-h-48 flex-col justify-between bg-ivory px-5 py-7 md:px-8 md:py-9 xl:px-12"
        >
          <div className="flex items-center justify-between text-muted">
            <span className="eyebrow">{String(index + 1).padStart(2, "0")}</span>
            <Icon className="size-5 text-ink" strokeWidth={1.25} aria-hidden />
          </div>
          <div className="mt-10">
            <h3 className="font-display text-sm tracking-tight md:text-base">{title}</h3>
            <p className="mt-2 text-xs leading-relaxed text-muted">{body}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
