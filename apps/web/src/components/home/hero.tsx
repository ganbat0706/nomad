import Image from "next/image";
import { ButtonLink } from "@/components/ui/button";
import { site } from "@/lib/site";
import { FadeIn, RiseIn, ScrollCue } from "./hero-motion";

/** Hero-гийн доод шугамд гарах богино баталгаа — TrustBar-ын хураангуй */
const facts = ["Made in Mongolia", "1–2 day delivery", "Pay with QPay"];

/**
 * Нүүрний баатар блок. Зураг нь LCP элемент тул `priority`.
 * Толгой (header) урсгалд байдаг тул hero өндөр нь дэлгэцийн үлдсэн хэсэг:
 * утсанд 100svh − (зарлал 36px + толгой 64px), дэлгэцэнд − (36 + 80).
 * Гарчиг зүүн доод буланд, тайлбар+товч баруун доод буланд — хоёр булан
 * хоорондын хоосон зай нь зургийг амьсгалуулна.
 */
export function Hero() {
  return (
    <section className="relative isolate flex min-h-[calc(100svh-6.25rem)] w-full flex-col overflow-hidden bg-ink text-ivory md:min-h-[calc(100svh-7.25rem)]">
      <Image
        src="https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&w=2000&q=80"
        alt="NOMAD new season collection"
        fill
        priority
        sizes="100vw"
        className="object-cover object-[50%_30%] opacity-80"
      />
      {/* Доод талд хүнд, дээд талд хөнгөн — текст уншигдана, зураг хар болохгүй */}
      <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/25 to-ink/30" aria-hidden />
      <div className="absolute inset-0 hidden bg-gradient-to-r from-ink/40 via-transparent to-transparent md:block" aria-hidden />

      {/* Дээд мета мөр */}
      <div className="container-page relative flex items-start justify-between pt-6 md:pt-8">
        <FadeIn delay={0.5}>
          <p className="eyebrow text-ivory/70">Winter 2026 — New Collection</p>
        </FadeIn>
        <FadeIn delay={0.6} className="hidden sm:block">
          <p className="eyebrow text-ivory/50">{site.tagline}</p>
        </FadeIn>
      </div>

      {/* Гол агуулга — доош чиглэнэ */}
      <div className="container-page relative flex flex-1 flex-col justify-end pb-8 pt-20 md:pb-10">
        <div className="grid gap-8 md:grid-cols-12 md:items-end md:gap-6">
          <h1 className="font-display text-[clamp(3.75rem,11vw,10rem)] font-black leading-[0.84] tracking-[-0.04em] md:col-span-8">
            <RiseIn delay={0.1}>Built for</RiseIn>
            {/* Хоёрдугаар мөр нимгэн жинтэй, бага зэрэг дотогш — нэг фонтын хоёр дуу хоолой */}
            <RiseIn delay={0.22} className="pl-[0.1em] font-normal text-ivory/90">
              the cold
            </RiseIn>
          </h1>

          <FadeIn delay={0.55} className="md:col-span-4 md:justify-self-end md:pb-2">
            <p className="max-w-sm text-balance text-sm leading-relaxed text-ivory/80 md:text-base">
              Cut for the Mongolian winter. Made to be worn every single day.
            </p>
            {/* Утсан дээр хоёр товч нэг мөрөнд багтана — босоо зай хэмнэнэ */}
            <div className="mt-6 grid grid-cols-2 gap-3 sm:flex sm:flex-wrap">
              <ButtonLink
                href="/collections/new-arrivals"
                size="lg"
                className="bg-ivory px-2 text-center text-[11px] leading-tight text-ink hover:bg-ivory sm:px-8 sm:text-xs"
              >
                Shop New Arrivals
              </ButtonLink>
              <ButtonLink
                href="/collections"
                size="lg"
                variant="secondary"
                className="border-ivory/40 px-2 text-center text-[11px] leading-tight text-ivory hover:border-ivory hover:bg-ivory hover:text-ink sm:px-8 sm:text-xs"
              >
                All Collections
              </ButtonLink>
            </div>
          </FadeIn>
        </div>

        {/* Доод шугам — hero-гийн ирмэгийг тодорхойлно */}
        <FadeIn delay={0.8}>
          <div className="mt-10 flex items-center justify-between border-t border-ivory/20 pt-5 md:mt-14">
            <ScrollCue label="Scroll" />
            <ul className="hidden items-center gap-6 md:flex">
              {facts.map((fact) => (
                <li key={fact} className="eyebrow text-ivory/60">
                  {fact}
                </li>
              ))}
            </ul>
            <p className="eyebrow text-ivory/50 md:hidden">N°01</p>
          </div>
        </FadeIn>
      </div>
    </section>
  );
}
