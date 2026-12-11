import { Badge, type BadgeTone } from "@/components/ui/badge";

type StatusMeta = { label: string; tone: BadgeTone };

/**
 * Backend-ийн төлөвийн утгыг монгол нэр, өнгөтэй холбоно. Энэ хүснэгт нь
 * бүх хуудасны ЦОРЫН ГАНЦ эх сурвалж — нэг төлөв хаана ч ижил өнгөтэй.
 * Шинэ төлөв нэмэгдвэл зөвхөн энэ хүснэгтийг засна.
 */
const STATUS_MAP: Record<string, StatusMeta> = {
  // Захиалга
  pending: { label: "Хүлээгдэж буй", tone: "warning" },
  confirmed: { label: "Баталгаажсан", tone: "info" },
  packed: { label: "Савласан", tone: "info" },
  shipped: { label: "Хүргэлтэд гарсан", tone: "info" },
  delivered: { label: "Хүргэгдсэн", tone: "success" },
  cancelled: { label: "Цуцлагдсан", tone: "danger" },
  refunded: { label: "Буцаасан", tone: "danger" },
  // Төлбөр
  unpaid: { label: "Төлөгдөөгүй", tone: "warning" },
  paid: { label: "Төлөгдсөн", tone: "success" },
  failed: { label: "Амжилтгүй", tone: "danger" },
  // Нийтлэг
  active: { label: "Идэвхтэй", tone: "success" },
  inactive: { label: "Идэвхгүй", tone: "neutral" },
  draft: { label: "Ноорог", tone: "neutral" },
  published: { label: "Нийтлэгдсэн", tone: "success" },
  archived: { label: "Архивласан", tone: "neutral" },
  approved: { label: "Зөвшөөрсөн", tone: "success" },
  rejected: { label: "Татгалзсан", tone: "danger" },
  // Харагдах эсэх (ангилал, баннер, хуудас)
  visible: { label: "Харагдана", tone: "success" },
  hidden: { label: "Нуугдсан", tone: "neutral" },
  expired: { label: "Хугацаа дууссан", tone: "danger" },
  scheduled: { label: "Хүлээгдэж буй", tone: "warning" },
  default: { label: "Анхдагч", tone: "info" },
};

/** Төлөвийн түлхүүрээс өнгөний аяыг авах — цэг, зурвасанд хэрэгтэй. */
export function statusTone(status: string): BadgeTone {
  return STATUS_MAP[status]?.tone ?? "neutral";
}

export function StatusBadge({ status }: { status: string | boolean | null | undefined }) {
  if (status === null || status === undefined || status === "") {
    return <Badge tone="neutral">—</Badge>;
  }
  const key = typeof status === "boolean" ? (status ? "active" : "inactive") : status;
  const meta = STATUS_MAP[key];
  return <Badge tone={meta?.tone ?? "neutral"}>{meta?.label ?? key}</Badge>;
}
