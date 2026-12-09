"use client";

import { motion, useReducedMotion } from "motion/react";

/**
 * Hero-гоос хуудас руу шилжих ирмэг — тасралтгүй урсах брэндийн мөр.
 * Хоёр хувь давхарлаж, -50% хүртэл шилжүүлснээр үл мэдэг давталт болно.
 * Хөдөлгөөн багасгах тохиргоотой хэрэглэгчид зогссон мөр харна.
 */
export function Marquee({ items }: { items: string[] }) {
  const reduced = useReducedMotion();
  const track = [...items, ...items];

  return (
    <div
      className="overflow-hidden border-y border-bone/10 bg-ink py-3.5 text-bone"
      role="marquee"
      aria-label={items.join(", ")}
    >
      <motion.div
        className="flex w-max items-center"
        animate={reduced ? undefined : { x: ["0%", "-50%"] }}
        transition={{ duration: 36, repeat: Infinity, ease: "linear" }}
        aria-hidden
      >
        {track.map((item, i) => (
          <span key={i} className="flex items-center">
            <span className="eyebrow whitespace-nowrap px-6 text-bone/85 md:px-10">{item}</span>
            <span className="size-1 rounded-full bg-accent" />
          </span>
        ))}
      </motion.div>
    </div>
  );
}
