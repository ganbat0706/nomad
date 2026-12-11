import { RedlineMark } from "./redline-mark";

/**
 * Хар дэвсгэр дээрх тэмдгийн хээ. Brandbook: хээ нь зөвхөн тэмдгээс
 * бүрдэнэ (бичиггүй), бүгд charcoal — ганц нэг нь л улаан.
 */
export function RedlinePattern({
  count = 12,
  accentIndex = 6,
}: {
  count?: number;
  accentIndex?: number;
}) {
  return (
    <div
      className="pointer-events-none absolute inset-0 grid grid-cols-4 content-evenly"
      aria-hidden
    >
      {Array.from({ length: count }, (_, i) => (
        <RedlineMark
          key={i}
          className={
            i === accentIndex
              ? "w-[110px] justify-self-center text-accent"
              : "w-[110px] justify-self-center text-rail-text-muted"
          }
        />
      ))}
    </div>
  );
}
