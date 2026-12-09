import type { Metadata } from "next";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { site } from "@/lib/site";
import { PageHero } from "@/components/content/page-hero";
import { ContactForm } from "@/components/content/contact-form";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Get in touch with NOMAD PROJECT: email, phone, address and opening hours. Orders, returns and sizing advice answered within 24 hours.",
};

const hours = [
  { days: "Mon – Fri", time: "10:00 – 20:00" },
  { days: "Sat", time: "11:00 – 20:00" },
  { days: "Sun", time: "12:00 – 18:00" },
];

const socials = [
  { label: "Instagram", href: site.social.instagram },
  { label: "Facebook", href: site.social.facebook },
  { label: "TikTok", href: site.social.tiktok },
];

export default function ContactPage() {
  return (
    <>
      <PageHero
        eyebrow="Contact"
        title="Got a question? Drop us a line."
        lead="Orders, shipping, sizing — whatever it is, we reply within 24 hours on business days."
      />

      <div className="container-page grid gap-16 py-16 md:grid-cols-12 md:py-24">
        <section className="md:col-span-7" aria-labelledby="contact-form-title">
          <h2 id="contact-form-title" className="sr-only">
            Contact form
          </h2>
          <ContactForm />
        </section>

        <aside className="md:col-span-4 md:col-start-9">
          <dl className="space-y-8">
            <div className="flex gap-4">
              <Mail aria-hidden className="mt-0.5 size-5 shrink-0 text-muted" />
              <div>
                <dt className="eyebrow text-muted">Email</dt>
                <dd className="mt-1">
                  <a href={`mailto:${site.email}`} className="underline-offset-4 hover:underline">
                    {site.email}
                  </a>
                </dd>
              </div>
            </div>
            <div className="flex gap-4">
              <Phone aria-hidden className="mt-0.5 size-5 shrink-0 text-muted" />
              <div>
                <dt className="eyebrow text-muted">Phone</dt>
                <dd className="mt-1">
                  <a href={`tel:${site.phone.replace(/\s/g, "")}`} className="underline-offset-4 hover:underline">
                    {site.phone}
                  </a>
                </dd>
              </div>
            </div>
            <div className="flex gap-4">
              <MapPin aria-hidden className="mt-0.5 size-5 shrink-0 text-muted" />
              <div>
                <dt className="eyebrow text-muted">Address</dt>
                <dd className="mt-1 leading-relaxed">{site.address}</dd>
              </div>
            </div>
            <div className="flex gap-4">
              <Clock aria-hidden className="mt-0.5 size-5 shrink-0 text-muted" />
              <div className="flex-1">
                <dt className="eyebrow text-muted">Opening hours</dt>
                <dd className="mt-1">
                  <ul className="divide-y divide-line">
                    {hours.map((h) => (
                      <li key={h.days} className="flex justify-between gap-4 py-2 text-sm">
                        <span>{h.days}</span>
                        <span className="tabular-nums text-muted">{h.time}</span>
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>
            </div>
          </dl>

          <div className="mt-12 border-t border-line pt-8">
            <p className="eyebrow text-muted">Social</p>
            <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
              {socials.map((s) => (
                <li key={s.label}>
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm font-medium underline-offset-4 hover:underline"
                  >
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </>
  );
}
