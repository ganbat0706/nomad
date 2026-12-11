import type { Metadata } from "next";
import { site } from "@/lib/site";
import { products } from "@/lib/catalog";
import { PageHero } from "@/components/content/page-hero";
import { ImageTextBlock } from "@/components/content/image-text-block";
import { CtaBand } from "@/components/content/cta-band";

export const metadata: Metadata = {
  title: "About",
  description:
    "NOMAD PROJECT — a streetwear brand started by two friends in Ulaanbaatar in 2024. Our story, our values, and what we make.",
};

const unsplash = (id: string) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1600&q=80`;

const values = [
  {
    title: "Quality first",
    text: "We choose fabric by weight and seams by stitch count. A hoodie should last three winters, not one — cheap and fast was never the goal.",
  },
  {
    title: "Made in Mongolia",
    text: "Most of the collection is sewn in our Ulaanbaatar workshop. The cashmere and wool come from Gobi goats and Khangai sheep — the origin is printed right on the label.",
  },
  {
    title: "Honest pricing",
    text: "We don't use discounts as a marketing trick. Prices stay the same all year; only leftover sizes get marked down at the end of a season.",
  },
];

const stats = [
  { value: "2024", label: "Founded" },
  { value: `${products.length}+`, label: "Products" },
  { value: "3", label: "Stores" },
  { value: "12,000+", label: "Customers" },
];

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="About"
        title="Nomad grit, cut for today."
        lead={site.description}
        image={{
          src: unsplash("photo-1441986300917-64674bd600d8"),
          alt: "Inside the NOMAD store — the collection hanging on the rail",
        }}
      />

      {/* Түүх */}
      <section className="container-page grid gap-10 py-20 md:grid-cols-12 md:py-28">
        <p className="eyebrow text-muted md:col-span-3">Our story</p>
        <div className="space-y-6 text-lg leading-relaxed md:col-span-7 md:text-xl">
          <p>
            Spring 2024. A small office in Ulaanbaatar, two friends — one a designer, the
            other raised on a sewing-shop floor — stuck on the same question: why is
            everything we wear imported?
          </p>
          <p>
            The first drop was 60 hoodies. One colour, one cut, one Instagram post. Gone in
            three days. We&apos;ve put out a collection every season since, and today we run
            three stores across Ulaanbaatar and Darkhan.
          </p>
          <p>
            The name isn&apos;t an accident. Being nomadic isn&apos;t just about moving — it&apos;s
            about carrying only what&apos;s built to last and fits the ground you&apos;re on. That&apos;s
            the standard we hold every piece to.
          </p>
        </div>
      </section>

      <ImageTextBlock
        eyebrow="Fabric"
        title="Heavyweight cotton, Mongolian cashmere."
        paragraphs={[
          "Our hoodies are cut from 480 gsm cotton — nearly twice the weight of the market average. Warmer to wear, and it holds its shape wash after wash.",
          "The cashmere in our knitwear comes straight from herders in Umnugovi. No middlemen, so the herder earns more and you pay what it's actually worth.",
        ]}
        image={{
          src: unsplash("photo-1434389677669-e08b4cac3105"),
          alt: "Close-up of a cream knit sweater's fabric",
        }}
      />

      <ImageTextBlock
        reverse
        eyebrow="Workshop"
        title="Sewn in Ulaanbaatar. Tested in Ulaanbaatar."
        paragraphs={[
          "Before a design hits the shelves, our team wears it for at least a full season. How warm a jacket is at -30°C, how a tee holds up after 50 washes — we find out ourselves before we put it in front of you.",
          "Our sewing workshop is in Bayangol District. Want to see it? Give us a heads-up and come by.",
        ]}
        image={{
          src: unsplash("photo-1467043237213-65f2da53396f"),
          alt: "Hands at work with fabric in the sewing workshop",
        }}
      />

      {/* Үнэт зүйлс */}
      <section className="border-y border-line bg-ivory">
        <div className="container-page py-20 md:py-28">
          <p className="eyebrow text-muted">Values</p>
          <h2 className="mt-4 max-w-2xl font-display text-2xl font-bold leading-tight tracking-tight md:text-4xl">
            Three things we never compromise on.
          </h2>
          <ul className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
            {values.map((item, i) => (
              <li key={item.title} className="border-t border-line-strong pt-6">
                <span className="font-display text-sm text-muted">0{i + 1}</span>
                <h3 className="mt-3 text-lg font-semibold">{item.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted md:text-base">{item.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Тоон үзүүлэлт */}
      <section className="container-page py-20 md:py-28">
        {/* dt нь dd-ийн өмнө байх ёстой (HTML), харагдах дарааллыг flex order-оор эргүүлнэ */}
        <dl className="grid grid-cols-2 gap-x-6 gap-y-12 md:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.label} className="flex flex-col">
              <dt className="order-2 mt-3 text-sm text-muted">{stat.label}</dt>
              <dd className="order-1 font-display text-4xl font-bold tracking-tight md:text-6xl">
                {stat.value}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <CtaBand
        title="Want to see the collection?"
        text="New pieces drop every week this season. Delivery within the city takes 1–2 days."
        primary={{ href: "/collections/new-arrivals", label: "New arrivals" }}
        secondary={{ href: "/stores", label: "Stores" }}
      />
    </>
  );
}
