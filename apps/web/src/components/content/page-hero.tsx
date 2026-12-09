import Image from "next/image";
import { cn } from "@/lib/cn";

interface PageHeroProps {
  /** Жижиг том үсэгтэй шошго — гарчгийн дээр */
  eyebrow: string;
  title: string;
  lead?: string;
  /** Байвал бүтэн өргөн editorial зураг гарчгийн доор харагдана */
  image?: { src: string; alt: string };
  className?: string;
}

/**
 * Статик хуудсуудын нэгдсэн толгой хэсэг. Бүх мэдээллийн хуудас үүнийг
 * ашигласнаар гарчгийн хэмжээ, зай, шошго хоорондоо ижил байна.
 */
export function PageHero({ eyebrow, title, lead, image, className }: PageHeroProps) {
  return (
    <header className={cn("border-b border-line", className)}>
      <div className="container-page py-16 md:py-24">
        <p className="eyebrow text-muted">{eyebrow}</p>
        <h1 className="mt-4 max-w-4xl font-display text-4xl font-bold leading-[1.05] tracking-tight md:text-6xl">
          {title}
        </h1>
        {lead ? (
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-muted md:text-lg">
            {lead}
          </p>
        ) : null}
      </div>

      {image ? (
        <div className="relative aspect-[4/5] w-full md:aspect-[16/7]">
          <Image
            src={image.src}
            alt={image.alt}
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
        </div>
      ) : null}
    </header>
  );
}
