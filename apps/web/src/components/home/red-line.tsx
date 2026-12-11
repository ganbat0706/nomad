import { useId } from "react";
import { STAR_PATH } from "@/components/brand/redline-shapes";

/**
 * Hero-гийн доод хил: улаан зурвас, түүнийг огтолж гарсан од.
 * Brandbook §4 — од шугамын зүүн захаас 2/3 цэгт сууна. Одны эргэн тойронд
 * зурвасыг ivory зураасаар тасалж "шугамаа давах" санааг гаргана.
 */
export function RedLine() {
  const clipId = useId();

  return (
    <div className="relative h-1.5 bg-red" aria-hidden>
      <svg
        viewBox="590 16 287 461"
        className="absolute left-[66.67%] top-1/2 h-9 w-6 -translate-x-1/2 -translate-y-1/2"
        focusable="false"
      >
        <clipPath id={clipId}>
          <rect x="560" y="209" width="360" height="74" />
        </clipPath>
        <path
          d={STAR_PATH}
          fill="none"
          stroke="var(--color-ivory)"
          strokeWidth="40"
          strokeMiterlimit="10"
          clipPath={`url(#${clipId})`}
        />
        <path d={STAR_PATH} fill="var(--color-red)" />
      </svg>
    </div>
  );
}
