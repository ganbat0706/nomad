import Image from "next/image";
import { ButtonLink } from "@/components/ui/button";
import { Eyebrow } from "./section-head";

const stats = [
  { label: "Founded", value: "2024" },
  { label: "Mongolian cashmere", value: "100%" },
  { label: "Stores", value: "3" },
  { label: "Customers", value: "12,000+" },
];

/**
 * Брэндийн түүх. Lookbook-т зураг зүүнд байсан тул энд баруунд — хуудас
 * уруудахад зураг/текст солигдон ээлжилнэ. Тоонууд шугамтай мөрүүд болж,
 * сүлжээ биш — текстийн баганын хэмнэлийг дагана.
 */
export function BrandStory() {
  return (
    <div className="grid gap-12 lg:grid-cols-12 lg:gap-8">
      <div className="flex flex-col lg:col-span-5">
        <Eyebrow className="mb-5">About us</Eyebrow>
        <h2 className="font-display text-[2rem] leading-[0.92] tracking-[-0.03em] sm:text-5xl lg:text-[3.25rem] xl:text-6xl">
          Nomad grit,
          <br />
          modern form
        </h2>
        <p className="mt-7 max-w-md text-sm leading-relaxed text-muted md:text-base">
          It started in 2024, in a small room in Ulaanbaatar: two friends and a
          first run of sixty hoodies. Today every piece is still cut and sewn here
          in Mongolia, from Mongolian cashmere and cotton, built to be worn
          anywhere in the world.
        </p>

        <dl className="mt-10 max-w-md divide-y divide-line border-y border-line">
          {stats.map((stat) => (
            <div key={stat.label} className="flex items-baseline justify-between gap-6 py-4">
              <dt className="text-xs text-muted">{stat.label}</dt>
              <dd className="font-display text-2xl tracking-tight lg:text-3xl">{stat.value}</dd>
            </div>
          ))}
        </dl>

        <ButtonLink href="/about" variant="secondary" className="mt-10 w-fit">
          Our story
        </ButtonLink>
      </div>

      <figure className="lg:col-span-6 lg:col-start-7">
        <div className="relative aspect-[4/5] overflow-hidden bg-line/40">
          <Image
            src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1400&q=80"
            alt="NOMAD store in Ulaanbaatar"
            fill
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover"
          />
        </div>
        <figcaption className="mt-4 flex items-center justify-between gap-4">
          <span className="eyebrow text-muted">Ikh Toiruu 15, Ulaanbaatar</span>
          <span className="eyebrow text-muted">Store N°1</span>
        </figcaption>
      </figure>
    </div>
  );
}
