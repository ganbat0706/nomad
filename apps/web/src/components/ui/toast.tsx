"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";

const VISIBLE_MS = 2400;

const ToastContext = createContext<{ show: (message: string) => void } | null>(null);

/**
 * Богино баталгаажуулах мессеж — "сагсанд нэмэгдлээ" гэх мэт.
 * Нэг удаад нэг л мессеж харагдана; шинэ нь хуучныг шууд солино.
 */
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [message, setMessage] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const show = useCallback((next: string) => {
    setMessage(next);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setMessage(null), VISIBLE_MS);
  }, []);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  return (
    <ToastContext.Provider value={{ show }}>
      {children}
      {/* Мессеж байхгүй үед ч амьд байна — дэлгэц уншигч өөрчлөлтийг сонсоно */}
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-6 z-[70] flex justify-center px-4"
      >
        {message && (
          <span className="rounded-full bg-ink px-5 py-3 text-sm font-semibold text-ivory shadow-none">
            {message}
          </span>
        )}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error("useToast must be used inside ToastProvider");
  return context;
}
