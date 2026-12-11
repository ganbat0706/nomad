import { cn } from "@/lib/cn";

/** Барааны зураг дээрх жижиг шошго — "NEW", "-20%", "SOLD OUT" */
export function Badge({
  children,
  tone = "red",
  className,
}: {
  children: React.ReactNode;
  tone?: "ink" | "red" | "muted";
  className?: string;
}) {
  const tones = {
    ink: "bg-ink text-ivory",
    red: "bg-red text-ivory",
    muted: "bg-ivory text-ink",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-bold uppercase leading-none tracking-[0.06em]",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
