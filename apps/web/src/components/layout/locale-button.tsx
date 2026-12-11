"use client";

import { useState } from "react";
import { LocaleModal } from "./locale-modal";

/** Хөлийн улс/валют/хэл сонгох товч — цонхны төлөвийг энэ л эзэмшинэ */
export function LocaleButton() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-expanded={open}
        className="inline-flex min-h-10 items-center rounded-full border border-ink px-4 text-[13px] font-semibold transition-colors duration-300 hover:bg-ink hover:text-ivory"
      >
        MN | MNT ₮ | English
      </button>
      <LocaleModal open={open} onClose={() => setOpen(false)} />
    </>
  );
}
