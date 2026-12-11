import { RedlinePattern } from "@/components/brand/redline-pattern";
import { ButtonLink } from "@/components/ui/button";

/**
 * REDLINE ертөнцийн хоёр хавтан: Community (хар, тэмдгийн хээтэй) ба
 * Members (blush). Brandbook §5 дарааллын 5 дахь блок.
 */
export function BrandDuo() {
  return (
    <section className="grid md:grid-cols-2" aria-label="REDLINE world">
      <div
        id="community"
        className="relative grid content-center justify-items-start gap-3.5 overflow-hidden bg-ink px-[max(1rem,4vw)] py-[clamp(1.75rem,4vw,3.5rem)] text-ivory"
      >
        <RedlinePattern />
        <p className="kick relative">REDLINE Community</p>
        <h2 className="h relative text-[clamp(1.875rem,3.6vw,3rem)]">
          The line that connects us.
        </h2>
        <p className="relative max-w-[27.5rem] text-ivory/80">
          Drops, events and collaborations from Ulaanbaatar and beyond.
        </p>
        <ButtonLink href="/about" variant="light" className="relative">
          Discover more
        </ButtonLink>
      </div>

      <div
        id="members"
        className="grid content-center justify-items-start gap-3.5 bg-blush px-[max(1rem,4vw)] py-[clamp(1.75rem,4vw,3.5rem)]"
      >
        <p className="kick">REDLINE Members</p>
        <h2 className="h text-[clamp(1.875rem,3.6vw,3rem)]">Room to be yourself.</h2>
        <p className="max-w-[27.5rem] text-ink/80">
          Early access to drops, member-only prices and invitations to REDLINE events.
        </p>
        <ButtonLink href="/#newsletter">Become a member</ButtonLink>
      </div>
    </section>
  );
}
