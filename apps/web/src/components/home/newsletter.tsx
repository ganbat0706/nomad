"use client";

import { useId, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";

const PREFERENCES = [
  { value: "men", label: "Men" },
  { value: "women", label: "Women" },
  { value: "both", label: "Both" },
];

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Brandbook §5: сонирхол, имэйл, нууцлалын зөвшөөрөл, алдааны мессеж.
 * Backend байхгүй тул илгээхэд зөвхөн талархлын мессеж гарна — API
 * холбогдоход `submit` дотор fetch нэмнэ.
 */
export function Newsletter() {
  const emailId = useId();
  const errorId = useId();
  const [email, setEmail] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!EMAIL_PATTERN.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }
    if (!agreed) {
      setError("Please accept the privacy policy.");
      return;
    }
    setError(null);
    setDone(true);
  };

  return (
    <section id="newsletter" className="bg-blush py-16 md:py-24" aria-label="Newsletter">
      <div className="container-page grid items-start gap-8 md:grid-cols-2">
        <div>
          <p className="kick">Newsletter</p>
          <h2 className="h mt-3 text-[clamp(1.875rem,3.6vw,3rem)]">Be the first to know</h2>
          <p className="mt-3 max-w-[26rem]">
            New collections and events, straight to your inbox. Subscribers get
            [TBD]% off their first order.
          </p>
        </div>

        <div aria-live="polite">
          {done ? (
            <p className="text-lg font-bold">
              Thanks for subscribing. We&rsquo;ll let you know as soon as the next
              collection drops.
            </p>
          ) : (
            <form onSubmit={submit} noValidate className="grid max-w-[38rem] gap-3.5">
              <fieldset className="m-0 border-0 p-0">
                <legend className="mb-2 text-sm text-muted">Your interest</legend>
                <div className="flex flex-wrap gap-2">
                  {PREFERENCES.map((preference) => (
                    <label
                      key={preference.value}
                      className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-ink px-4 text-sm font-semibold"
                    >
                      <input
                        type="radio"
                        name="preference"
                        value={preference.value}
                        defaultChecked={preference.value === "both"}
                        className="accent-red"
                      />
                      {preference.label}
                    </label>
                  ))}
                </div>
              </fieldset>

              <label htmlFor={emailId} className="text-sm text-muted">
                Email address
              </label>
              <div className="flex flex-wrap gap-2.5">
                <input
                  id={emailId}
                  type="email"
                  autoComplete="email"
                  placeholder="you@email.com"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  aria-invalid={error !== null}
                  aria-describedby={error ? errorId : undefined}
                  className="h-12 min-w-[16rem] flex-1 border-0 border-b-[1.5px] border-ink bg-transparent px-0.5 text-base placeholder:text-muted focus:outline-none focus-visible:border-red"
                />
                <Button type="submit">Subscribe</Button>
              </div>

              <label className="flex items-start gap-2.5 text-sm">
                <input
                  type="checkbox"
                  checked={agreed}
                  onChange={(event) => setAgreed(event.target.checked)}
                  className="mt-0.5 h-5 w-5 accent-red"
                />
                I have read and accept the privacy policy.
              </label>

              {error && (
                <p id={errorId} role="alert" className="text-sm font-semibold text-red">
                  {error}
                </p>
              )}
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
