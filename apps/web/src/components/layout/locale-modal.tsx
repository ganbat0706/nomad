"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EASE_OUT_SOFT, useOverlay } from "./use-overlay";

/** Хүргэлтийн улс. Бодит жагсаалт тодорхой болоход энд нэмнэ. */
const COUNTRIES = ["Mongolia · MNT ₮", "[TBD: other countries]"];
const LANGUAGES = ["English", "Монгол"];

/**
 * "Зөв газраа байна уу?" — улс/валют/хэл сонгох цонх.
 * Одоогоор зөвхөн дүрслэл: сонголт хадгалагдахгүй, i18n хараахан байхгүй.
 */
export function LocaleModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const panelRef = useRef<HTMLDivElement>(null);
  const [country, setCountry] = useState(COUNTRIES[0]);
  const [language, setLanguage] = useState(LANGUAGES[0]);
  useOverlay(open, onClose, panelRef);

  const selectClass =
    "h-12 w-full border border-ink bg-transparent px-3 text-base text-ink";

  return (
    <AnimatePresence>
      {open && (
        <motion.div key="locale" className="fixed inset-0 z-[61] flex items-center justify-center p-4">
          <motion.div
            className="absolute inset-0 bg-ink/55"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            onClick={onClose}
            aria-hidden="true"
          />
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="locale-title"
            className="relative grid w-full max-w-[27.5rem] gap-4 bg-ivory p-7"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.35, ease: EASE_OUT_SOFT }}
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="absolute right-3 top-3 inline-flex h-11 w-11 items-center justify-center text-ink transition-colors duration-300 hover:text-red"
            >
              <X className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />
            </button>

            <h2 id="locale-title" className="h text-xl">
              Are you in the right place?
            </h2>
            <p className="text-sm text-muted">
              Orders are delivered only to the country you select.
            </p>

            <label className="eyebrow text-muted" htmlFor="locale-country">
              Shipping country
            </label>
            <select
              id="locale-country"
              value={country}
              onChange={(event) => setCountry(event.target.value)}
              className={selectClass}
            >
              {COUNTRIES.map((option) => (
                <option key={option}>{option}</option>
              ))}
            </select>

            <label className="eyebrow text-muted" htmlFor="locale-language">
              Language
            </label>
            <select
              id="locale-language"
              value={language}
              onChange={(event) => setLanguage(event.target.value)}
              className={selectClass}
            >
              {LANGUAGES.map((option) => (
                <option key={option}>{option}</option>
              ))}
            </select>

            <Button type="button" onClick={onClose} className="mt-2 w-full">
              Save
            </Button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
