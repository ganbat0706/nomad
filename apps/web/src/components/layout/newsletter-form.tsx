"use client";

import { useId, useState, type FormEvent } from "react";
import { ArrowRight } from "lucide-react";

/**
 * Footer-ийн newsletter форм. Backend байхгүй тул илгээхэд зөвхөн амжилттай
 * мессеж харуулна — API холбогдоход `submit` дотор fetch нэмнэ.
 */
export function NewsletterForm() {
  const inputId = useId();
  const hintId = useId();
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!email.trim()) return;
    setSubmitted(true);
  };

  return (
    <div aria-live="polite" className="w-full">
      {submitted ? (
        <p role="status" className="border-t border-ink pt-5 text-sm md:text-base">
          <span className="font-medium text-success">Thanks.</span>{" "}
          <span className="text-muted">
            {email} is on the list &mdash; you&rsquo;ll be first to know about new drops.
          </span>
        </p>
      ) : (
        <form onSubmit={submit}>
          <label htmlFor={inputId} className="eyebrow block text-muted">
            Email address
          </label>
          {/* Доод зураас фокус дээр хар болж тодорно — хайлтын талбартай ижил хэл */}
          <div className="group mt-3 flex items-center gap-3 border-b border-line-strong pb-2 transition-colors duration-300 focus-within:border-ink">
            <input
              id={inputId}
              type="email"
              name="email"
              required
              autoComplete="email"
              inputMode="email"
              placeholder="you@email.com"
              aria-describedby={hintId}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="min-w-0 flex-1 bg-transparent py-2 text-lg outline-none placeholder:text-muted/60 focus-visible:outline-none md:text-2xl"
            />
            <button
              type="submit"
              aria-label="Subscribe"
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center bg-ink text-ivory transition-colors duration-300 hover:bg-charcoal md:h-12 md:w-12"
            >
              <ArrowRight className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
            </button>
          </div>
          <p id={hintId} className="mt-3 text-xs text-muted">
            No more than two emails a month. Unsubscribe anytime.
          </p>
        </form>
      )}
    </div>
  );
}
