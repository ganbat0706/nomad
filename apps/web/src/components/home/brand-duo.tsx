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
        className="relative grid min-h-[26rem] content-end justify-items-start gap-4 overflow-hidden bg-ink px-6 py-14 text-ivory md:px-12 md:py-20"
      >
        <RedlinePattern />
        <p className="kick relative">REDLINE Community</p>
        <h2 className="h relative text-[clamp(1.875rem,3.6vw,3rem)]">
          The line that connects us.
        </h2>
        <p className="relative max-w-[27.5rem] text-ivory/80">
          [TBD: community events and collaborations]
        </p>
        <ButtonLink href="/about" variant="light" className="relative">
          Learn more
        </ButtonLink>
      </div>

      <div
        id="members"
        className="grid min-h-[26rem] content-end justify-items-start gap-4 bg-blush px-6 py-14 md:px-12 md:py-20"
      >
        <p className="kick">REDLINE Members</p>
        <h2 className="h text-[clamp(1.875rem,3.6vw,3rem)]">Room to be yourself.</h2>
        <p className="max-w-[27.5rem] text-ink/80">[TBD: membership benefits]</p>
        <ButtonLink href="/#newsletter">Become a member</ButtonLink>
      </div>
    </section>
  );
}
