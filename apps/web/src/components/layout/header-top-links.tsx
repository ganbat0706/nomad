import Link from "next/link";
import { TOP_LINKS } from "@/lib/navigation";

/**
 * Толгойн хамгийн дээд мөр — улирлын түргэн холбоос.
 * Зай багатай дэлгэцэнд нуугдана; гар утсанд hamburger цэс нь үүнийг орлоно.
 */
export function HeaderTopLinks() {
  return (
    <nav
      aria-label="Quick links"
      className="hidden justify-end gap-6 pt-2 text-[13px] lg:flex"
    >
      {TOP_LINKS.map((link) => (
        <Link
          key={`${link.href}-${link.label}`}
          href={link.href}
          className="inline-flex items-center gap-1.5 transition-colors duration-300 hover:text-blush"
        >
          {link.label}
          {link.tag && (
            <span className="rounded-full bg-red px-1.5 py-0.5 text-[11px] font-bold leading-none text-ivory">
              {link.tag}
            </span>
          )}
        </Link>
      ))}
    </nav>
  );
}
