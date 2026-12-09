import Image from "next/image";
import { cn } from "@/lib/cn";

interface ImageTextBlockProps {
  eyebrow: string;
  title: string;
  paragraphs: string[];
  image: { src: string; alt: string };
  /** Зураг баруун талд байх эсэх — ээлжилсэн байрлалд */
  reverse?: boolean;
}

/** Editorial маягийн зураг + текст хос. Утсан дээр зураг дээр, текст доор. */
export function ImageTextBlock({ eyebrow, title, paragraphs, image, reverse }: ImageTextBlockProps) {
  return (
    <section className="container-page grid gap-10 py-20 md:grid-cols-2 md:items-center md:gap-16 md:py-28">
      <div className={cn("relative aspect-[4/5] w-full", reverse && "md:order-2")}>
        <Image
          src={image.src}
          alt={image.alt}
          fill
          sizes="(min-width: 768px) 50vw, 100vw"
          className="object-cover"
        />
      </div>
      <div className={cn("max-w-xl", reverse && "md:order-1 md:justify-self-end")}>
        <p className="eyebrow text-muted">{eyebrow}</p>
        <h2 className="mt-4 font-display text-2xl font-bold leading-tight tracking-tight md:text-4xl">
          {title}
        </h2>
        <div className="mt-6 space-y-4 text-base leading-relaxed text-muted">
          {paragraphs.map((text) => (
            <p key={text}>{text}</p>
          ))}
        </div>
      </div>
    </section>
  );
}
