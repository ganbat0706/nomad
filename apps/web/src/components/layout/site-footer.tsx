import Link from "next/link";
import { ArrowUp } from "lucide-react";
import type { ReactNode } from "react";
import { getCategories } from "@/lib/catalog";
import { site } from "@/lib/site";
import { NewsletterForm } from "./newsletter-form";

interface FooterLink {
  href: string;
  label: string;
}

const HELP_LINKS: FooterLink[] = [
  { href: "/shipping-returns", label: "Shipping & Returns" },
  { href: "/tracking", label: "Track Order" },
  { href: "/faq", label: "Size Guide" },
  { href: "/faq", label: "FAQ" },
  { href: "/contact", label: "Contact" },
];

const BRAND_LINKS: FooterLink[] = [
  { href: "/about", label: "About" },
  { href: "/stores", label: "Stores" },
  { href: "/collections/new-arrivals", label: "New Arrivals" },
];

const SOCIAL_LINKS: FooterLink[] = [
  { href: site.social.instagram, label: "Instagram" },
  { href: site.social.facebook, label: "Facebook" },
  { href: site.social.tiktok, label: "TikTok" },
];

/** Доогуур зураас hover-т зүүнээс гарч ирнэ — толгойн цэстэй ижил хэл */
const linkClass =
  "relative inline-block py-0.5 text-sm text-ink transition-colors duration-300 hover:text-muted " +
  "after:absolute after:inset-x-0 after:bottom-0 after:h-px after:origin-right after:scale-x-0 after:bg-current " +
  "after:transition-transform after:duration-500 after:ease-[var(--ease-out-soft)] hover:after:origin-left hover:after:scale-x-100";

function FooterColumn({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <p className="eyebrow text-muted">{title}</p>
      <div className="mt-5">{children}</div>
    </div>
  );
}

function LinkList({ links }: { links: FooterLink[] }) {
  return (
    <ul className="space-y-2.5">
      {links.map((link) => (
        <li key={`${link.href}-${link.label}`}>
          <Link href={link.href} className={linkClass}>
            {link.label}
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function SiteFooter() {
  const shopLinks: FooterLink[] = getCategories().map((c) => ({
    href: `/collections/${c.slug}`,
    label: c.name,
  }));
  shopLinks.push({ href: "/collections", label: "All products" });

  return (
    <footer className="border-t border-line bg-ivory">
      <section
        aria-labelledby="newsletter-heading"
        className="container-page grid gap-10 py-20 md:grid-cols-12 md:items-end md:gap-12 md:py-28"
      >
        <div className="md:col-span-7">
          <p className="eyebrow text-muted">Newsletter</p>
          <h2
            id="newsletter-heading"
            className="font-display mt-4 max-w-xl text-3xl font-bold leading-[1.05] tracking-tight md:text-5xl"
          >
            Be first to know about new drops.
          </h2>
          <p className="mt-5 max-w-md text-sm text-muted md:text-base">
            New arrivals, subscriber-only sales and in-store events.
          </p>
        </div>
        <div className="md:col-span-5">
          <NewsletterForm />
        </div>
      </section>

      <div className="border-t border-line">
        <div className="container-page grid grid-cols-2 gap-x-6 gap-y-12 py-16 md:grid-cols-12 md:gap-x-8 md:py-20">
          {/* Брэндийн багана: лого, уриа, холбоо барих — зүүн талд өргөн зай эзэлнэ */}
          <div className="col-span-2 md:col-span-4 lg:col-span-5">
            <p className="font-display text-2xl font-black leading-none tracking-tight">{site.name}</p>
            <p className="mt-3 max-w-sm text-sm text-muted">{site.description}</p>
            <address className="mt-8 space-y-2.5 text-sm not-italic">
              <p>
                <a href={`mailto:${site.email}`} className={linkClass}>
                  {site.email}
                </a>
              </p>
              <p>
                <a href={`tel:${site.phone.replace(/\s+/g, "")}`} className={`${linkClass} tabular-nums`}>
                  {site.phone}
                </a>
              </p>
              <p className="max-w-xs text-muted">{site.address}</p>
            </address>
          </div>

          <div className="md:col-span-3 lg:col-span-2">
            <FooterColumn title="Shop">
              <LinkList links={shopLinks} />
            </FooterColumn>
          </div>
          <div className="md:col-span-3 lg:col-span-3">
            <FooterColumn title="Help">
              <LinkList links={HELP_LINKS} />
            </FooterColumn>
          </div>
          <div className="md:col-span-2">
            <FooterColumn title="Brand">
              <LinkList links={BRAND_LINKS} />
            </FooterColumn>
          </div>
        </div>
      </div>

      <div className="border-t border-line">
        <div className="container-page flex flex-col gap-4 py-5 md:flex-row md:items-center md:justify-between">
          <ul className="-ml-2 flex flex-wrap" aria-label="Social">
            {SOCIAL_LINKS.map((link) => (
              <li key={link.label}>
                <a
                  href={link.href}
                  target="_blank"
                  rel="noreferrer"
                  className="eyebrow inline-flex min-h-10 items-center px-2 text-ink transition-colors duration-300 hover:text-muted"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>

          <p className="order-last text-xs text-muted md:order-first">
            © {site.fullName} · Ulaanbaatar. All rights reserved.
          </p>

          <div className="flex items-center justify-between gap-6 md:justify-end">
            <p className="text-xs text-muted">Mongolia · MNT ₮</p>
            {/* `#top` — id байхгүй үед хөтөч хуудасны дээд хэсэг рүү гүйлгэнэ (HTML стандарт) */}
            <a
              href="#top"
              className="inline-flex min-h-10 items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-ink transition-colors duration-300 hover:text-muted"
            >
              Back to top
              <ArrowUp className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
