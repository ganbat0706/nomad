"use client";

import { useEffect, useId, useRef, useState } from "react";
import { X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

const COLUMNS = ["Size", "Chest (cm)", "Length (cm)", "Sleeve (cm)"];
const ROWS: string[][] = [
  ["XS", "100", "64", "58"],
  ["S", "106", "67", "60"],
  ["M", "112", "70", "62"],
  ["L", "118", "73", "64"],
  ["XL", "124", "76", "66"],
  ["XXL", "130", "79", "68"],
];

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** "Хэмжээний заавар" холбоос + хэмжээний хүснэгттэй modal */
export function SizeGuide() {
  const [open, setOpen] = useState(false);
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const dialog = dialogRef.current;
    const trigger = triggerRef.current;
    dialog?.querySelector<HTMLElement>(FOCUSABLE)?.focus();
    document.body.style.overflow = "hidden";

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
      // Tab-ийг modal дотор эргүүлнэ — ард байгаа хуудас руу гарахгүй
      if (e.key === "Tab" && dialog) {
        const nodes = dialog.querySelectorAll<HTMLElement>(FOCUSABLE);
        const first = nodes[0];
        const last = nodes[nodes.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      trigger?.focus();
    };
  }, [open]);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(true)}
        className="-my-2 -mr-2 px-2 py-2 text-xs text-muted underline underline-offset-4 transition-colors duration-300 hover:text-ink"
      >
        Size guide
      </button>

      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6">
            <motion.button
              type="button"
              aria-label="Close"
              onClick={() => setOpen(false)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="absolute inset-0 bg-ink/50"
            />
            <motion.div
              ref={dialogRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby={titleId}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 24 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="relative max-h-[90dvh] w-full max-w-lg overflow-y-auto bg-paper p-6 sm:p-8"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="eyebrow text-muted">Size guide</p>
                  <h2 id={titleId} className="mt-1 font-display text-xl font-bold tracking-tight">
                    Garment measurements
                  </h2>
                </div>
                <button
                  type="button"
                  aria-label="Close"
                  onClick={() => setOpen(false)}
                  className="-mr-2 -mt-2 flex size-10 items-center justify-center transition-colors hover:text-muted"
                >
                  <X className="size-5" />
                </button>
              </div>

              <table className="mt-6 w-full border-collapse text-sm">
                <thead>
                  <tr className="border-b border-line-strong">
                    {COLUMNS.map((c) => (
                      <th key={c} scope="col" className="eyebrow py-2 text-left font-medium text-muted">
                        {c}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {ROWS.map(([size, ...values]) => (
                    <tr key={size} className="border-b">
                      <th scope="row" className="py-2.5 text-left font-medium">
                        {size}
                      </th>
                      {values.map((v, i) => (
                        <td key={i} className="py-2.5 tabular-nums">
                          {v}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="mt-6 space-y-2 text-xs leading-relaxed text-muted">
                <p>Measurements are of the garment, not the body. For a looser fit, size up.</p>
                <p>Chest is measured armpit to armpit laid flat, then doubled. Length runs from the highest point of the shoulder to the hem.</p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
