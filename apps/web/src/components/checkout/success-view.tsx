"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { Check, Copy } from "lucide-react";

/**
 * `?order=` параметрийг уншдаг тул энэ компонент заавал <Suspense> дотор байна
 * (Cache Components). Хуулах товч нь clipboard API-гүй орчинд зүгээр л юу ч хийхгүй.
 */
export function OrderNumber() {
  const params = useSearchParams();
  const order = params.get("order") ?? "—";
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(order);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard зөвшөөрөлгүй (http эсвэл хуучин браузер) — чимээгүй өнгөрнө
    }
  }

  return (
    <div className="inline-flex items-stretch border border-line bg-ivory">
      <div className="px-5 py-3 text-left">
        <p className="eyebrow text-muted">Order number</p>
        <p className="mt-1 font-mono text-lg tracking-wider">{order}</p>
      </div>
      <button
        type="button"
        onClick={copy}
        aria-label={copied ? "Copied" : "Copy order number"}
        className="flex w-14 items-center justify-center border-l border-line text-ink transition-colors hover:bg-ivory"
      >
        {copied ? (
          <Check className="size-4 text-success" aria-hidden />
        ) : (
          <Copy className="size-4" aria-hidden />
        )}
      </button>
      <span className="sr-only" aria-live="polite">
        {copied ? "Order number copied" : ""}
      </span>
    </div>
  );
}

export function OrderNumberSkeleton() {
  return (
    <div className="inline-flex h-[4.25rem] w-64 animate-pulse border border-line bg-ivory" aria-hidden />
  );
}
