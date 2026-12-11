import Link from "next/link";
import { RedlineWordmark } from "@/components/brand/redline-wordmark";
import { FOOTER_COLUMNS } from "@/lib/navigation";
import { site } from "@/lib/site";
import { LocaleButton } from "./locale-button";

/* Cache Components: prerender-д `new Date()` тогтворгүй утга тул жил нь тогтмол.
   Шинэ жилд энэ тоог шинэчилнэ. */
const COPYRIGHT_YEAR = 2026;

const SOCIAL_LINKS = [
  { href: site.social.instagram, label: "Instagram" },
  { href: site.social.tiktok, label: "TikTok" },
  { href: site.social.facebook, label: "Facebook" },
  { href: site.social.youtube, label: "YouTube" },
];

const linkClass =
  "inline-block py-0.5 text-[15px] text-ink transition-colors duration-300 hover:text-red";

/**
 * Хөл: 4 багана, дараа нь дэлгэцийн өргөнтэй улаан үгийн тэмдэг.
 * Brandbook §5: footer-т том улаан REDLINE, доор нь улс/валют/хэл сонгогч.
 */
export function SiteFooter() {
  return (
    <footer className="border-t border-line pb-6 pt-14">
      <div className="container-page">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          {FOOTER_COLUMNS.map((column) => (
            <div key={column.title}>
              <p className="eyebrow mb-4">{column.title}</p>
              <ul className="space-y-2">
                {column.links.map((link) => (
                  <li key={`${link.href}-${link.label}`}>
                    <Link href={link.href} className={linkClass}>
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div>
            <p className="eyebrow mb-4">Social</p>
            <ul className="space-y-2">
              {SOCIAL_LINKS.map((link) => (
                <li key={link.label}>
                  <a href={link.href} target="_blank" rel="noreferrer" className={linkClass}>
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Дэлгэцийн өргөнтэй үгийн тэмдэг — брэндийн гарын үсэг */}
        <RedlineWordmark
          className="mb-4 mt-10 block w-full text-red"
          label={site.name}
          preserveAspectRatio="xMidYMid meet"
        />

        <div className="flex flex-wrap items-center justify-between gap-3 text-[13px] text-muted">
          <span>© {COPYRIGHT_YEAR} {site.name}</span>
          <LocaleButton />
        </div>
      </div>
    </footer>
  );
}
