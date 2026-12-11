import { Badge, type BadgeTone } from "@/components/ui/badge";

type StatusMeta = { label: string; tone: BadgeTone };

/**
 * Backend-ийн төлөвийн утгыг монгол нэр, өнгөтэй холбоно. Энэ хүснэгт нь
 * бүх хуудасны ЦОРЫН ГАНЦ эх сурвалж — нэг төлөв хаана ч ижил өнгөтэй.
 * Шинэ төлөв нэмэгдвэл зөвхөн энэ хүснэгтийг засна.
 */
const STATUS_MAP: Record<string, StatusMeta> = {
  // Order
  pending: { label: "Pending", tone: "warning" },
  confirmed: { label: "Confirmed", tone: "info" },
  packed: { label: "Packed", tone: "info" },
  shipped: { label: "Shipped", tone: "info" },
  delivered: { label: "Delivered", tone: "success" },
  cancelled: { label: "Cancelled", tone: "danger" },
  refunded: { label: "Refunded", tone: "danger" },
  // Payment
  unpaid: { label: "Unpaid", tone: "warning" },
  paid: { label: "Paid", tone: "success" },
  failed: { label: "Failed", tone: "danger" },
  // Totalлэг
  active: { label: "Active", tone: "success" },
  inactive: { label: "Inactive", tone: "neutral" },
  draft: { label: "Draft", tone: "neutral" },
  published: { label: "Published", tone: "success" },
  archived: { label: "Archived", tone: "neutral" },
  approved: { label: "Approved", tone: "success" },
  rejected: { label: "Rejected", tone: "danger" },
  // Харагдах эсэх (ангилал, баннер, хуудас)
  visible: { label: "Visible", tone: "success" },
  hidden: { label: "Hidden", tone: "neutral" },
  expired: { label: "Expired", tone: "danger" },
  scheduled: { label: "Scheduled", tone: "warning" },
  default: { label: "Default", tone: "info" },
};

/** Төлөвийн түлхүүрээс өнгөний аяыг авах — цэг, зурвасанд хэрэгтэй. */
export function statusTone(status: string): BadgeTone {
  return STATUS_MAP[status]?.tone ?? "neutral";
}

export function StatusBadge({ status }: { status: string | boolean | null | undefined }) {
  if (status === null || status === undefined || status === "") {
    return <Badge tone="neutral" dot>—</Badge>;
  }
  const key = typeof status === "boolean" ? (status ? "active" : "inactive") : status;
  const meta = STATUS_MAP[key];
  return (
    <Badge tone={meta?.tone ?? "neutral"} dot>
      {meta?.label ?? key}
    </Badge>
  );
}
