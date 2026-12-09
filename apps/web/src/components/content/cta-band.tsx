import { ButtonLink } from "@/components/ui/button";

interface CtaBandProps {
  title: string;
  text: string;
  primary: { href: string; label: string };
  secondary?: { href: string; label: string };
}

/** Хуудасны доод талын хар дэвсгэртэй уриалга. */
export function CtaBand({ title, text, primary, secondary }: CtaBandProps) {
  return (
    <section className="bg-ink text-bone">
      <div className="container-page flex flex-col items-start gap-8 py-20 md:flex-row md:items-end md:justify-between md:py-28">
        <div className="max-w-2xl">
          <h2 className="font-display text-3xl font-bold leading-tight tracking-tight md:text-5xl">
            {title}
          </h2>
          <p className="mt-4 text-base leading-relaxed text-bone/70 md:text-lg">{text}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <ButtonLink href={primary.href} className="bg-bone text-ink hover:bg-paper">
            {primary.label}
          </ButtonLink>
          {secondary ? (
            <ButtonLink
              href={secondary.href}
              variant="secondary"
              className="border-bone/40 text-bone hover:border-bone hover:bg-bone hover:text-ink"
            >
              {secondary.label}
            </ButtonLink>
          ) : null}
        </div>
      </div>
    </section>
  );
}
