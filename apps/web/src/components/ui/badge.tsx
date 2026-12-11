import { cn } from "@/lib/cn";

/** Барааны зураг дээрх жижиг шошго — "ШИНЭ", "-20%", "ДУУССАН" */
export function Badge({
  children,
  tone = "ink",
  className,
}: {
  children: React.ReactNode;
  tone?: "ink" | "red" | "muted";
  className?: string;
}) {
  const tones = {
    ink: "bg-ink text-ivory",
    red: "bg-red text-white",
    muted: "bg-ivory/90 text-ink backdrop-blur-sm",
  };
  return (
    <span
      className={cn(
        "eyebrow inline-flex items-center px-2 py-1 leading-none",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
