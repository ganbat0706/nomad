import Image from "next/image";
import { site } from "@/lib/site";
import { Eyebrow, InlineLink } from "./section-head";

const shots = [
  "photo-1483985988355-763728e1935b",
  "photo-1434389677669-e08b4cac3105",
  "photo-1467043237213-65f2da53396f",
  "photo-1515886657613-9f3515b0c78f",
  "photo-1507003211169-0a1dd7228f2d",
  "photo-1539109136881-3be0616acf4b",
];

/** Хэрэглэгчдийн зураг — ирмэгээс ирмэг хүртэл, хайрлайн зайтай 6 квадрат. */
export function Community() {
  return (
    <div>
      <div className="container-page mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between md:mb-10">
        <div>
          <Eyebrow className="mb-4">Community</Eyebrow>
          <h2 className="font-display text-[2rem] leading-[0.92] tracking-[-0.03em] sm:text-5xl lg:text-6xl">
            #NOMADPROJECT
          </h2>
        </div>
        <InlineLink href={site.social.instagram} external>
          Follow on Instagram
        </InlineLink>
      </div>

      <ul className="grid grid-cols-3 gap-px bg-line md:grid-cols-6">
        {shots.map((id) => (
          <li key={id} className="group relative aspect-square overflow-hidden bg-ink">
            <Image
              src={`https://images.unsplash.com/${id}?auto=format&fit=crop&w=600&q=70`}
              alt=""
              aria-hidden
              fill
              sizes="(min-width: 768px) 17vw, 34vw"
              className="object-cover opacity-95 transition-all duration-700 ease-[var(--ease-out-soft)] group-hover:scale-105 group-hover:opacity-100"
            />
          </li>
        ))}
      </ul>
    </div>
  );
}
