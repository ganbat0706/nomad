import { TriangleExclamationPoint } from "lucide-react";

/**
 * Самбарын өгөгдөл ирээгүй үеийн мэдэгдэл. Text нь backend-ийн
 * `responseMsg` — энд англи мессеж зохиохгүй.
 */
export function DashboardAlert({ message }: { message: string }) {
  return (
    <div
      role="alert"
      className="mb-4 flex items-start gap-3 rounded-md border border-accent/30 bg-accent-soft px-4 py-3"
    >
      <TriangleExclamationPoint className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden />
      <div className="space-y-0.5">
        <p className="text-sm font-medium text-accent">{message}</p>
        <p className="text-xs text-ink-soft">
          The figures below may be empty. Try reloading the page.
        </p>
      </div>
    </div>
  );
}
