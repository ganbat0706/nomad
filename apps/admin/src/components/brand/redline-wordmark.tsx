import { WORDMARK_PATH, WORDMARK_VIEWBOX } from "./redline-shapes";

/**
 * REDLINE үгийн тэмдэг. Өнгийг эцэг элемент `text-*` классаар өгнө.
 * `label` өгвөл дэлгэц уншигчид нэр болж сонсогдоно, эс бөгөөс чимэглэл.
 */
export function RedlineWordmark({
  className,
  label,
  preserveAspectRatio,
}: {
  className?: string;
  label?: string;
  preserveAspectRatio?: string;
}) {
  return (
    <svg
      viewBox={WORDMARK_VIEWBOX}
      className={className}
      preserveAspectRatio={preserveAspectRatio}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
    >
      <path fill="currentColor" fillRule="evenodd" d={WORDMARK_PATH} />
    </svg>
  );
}
