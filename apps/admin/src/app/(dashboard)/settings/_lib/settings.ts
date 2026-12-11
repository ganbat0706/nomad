/**
 * Тохиргооны домэйн. Талбарууд backend-ийн `models.CoreSetting`,
 * `models.CoreShippingMethod`-той яг ижил (camelCase).
 * `value` нь jsonb тул текст, тоо, true/false, нийлмэл объект бүгд байж болно.
 */

export type Setting = {
  id: string;
  key: string;
  value: unknown;
  description: string;
  createdAt: string;
  updatedAt: string;
};

export type ShippingMethod = {
  id: string;
  code: string;
  name: string;
  description: string;
  price: number;
  freeAbove: number;
  estimatedDays: number;
  zones: unknown;
  sortOrder: number;
  isDisabled: boolean;
  createdAt: string;
  updatedAt: string;
};

/** Утгыг ямар талбараар засахыг шийднэ. */
export type SettingValueKind = "text" | "number" | "boolean" | "json";

export const SETTING_VALUE_KINDS: { value: SettingValueKind; label: string }[] = [
  { value: "text", label: "Текст" },
  { value: "number", label: "Тоо" },
  { value: "boolean", label: "Тийм / Үгүй" },
  { value: "json", label: "Нийлмэл (JSON)" },
];

export function settingValueKind(value: unknown): SettingValueKind {
  if (typeof value === "string") return "text";
  if (typeof value === "number") return "number";
  if (typeof value === "boolean") return "boolean";
  return "json";
}

export function settingKindLabel(kind: SettingValueKind): string {
  return SETTING_VALUE_KINDS.find((item) => item.value === kind)?.label ?? kind;
}

/** Жагсаалтад харуулах богино текст. */
export function settingValuePreview(value: unknown): string {
  if (value === null || value === undefined) return "—";
  if (typeof value === "boolean") return value ? "Тийм" : "Үгүй";
  if (typeof value === "string") return value || "—";
  if (typeof value === "number") return String(value);
  return JSON.stringify(value);
}

/** Засварын талбарт тавих анхны текст. */
export function settingValueToInput(value: unknown, kind: SettingValueKind): string {
  if (kind === "json") {
    if (value === null || value === undefined) return "";
    try {
      return JSON.stringify(value, null, 2);
    } catch {
      return "";
    }
  }
  if (value === null || value === undefined) return "";
  return String(value);
}

export type ParsedValue =
  | { ok: true; value: unknown }
  | { ok: false; message: string };

/** Талбарын текстийг backend рүү явуулах jsonb утга болгоно. */
export function parseSettingValue(kind: SettingValueKind, raw: string): ParsedValue {
  if (kind === "text") return { ok: true, value: raw };
  if (kind === "boolean") return { ok: true, value: raw === "true" };
  if (kind === "number") {
    const trimmed = raw.trim();
    if (!trimmed) return { ok: false, message: "Утгыг тоогоор оруулна уу" };
    const parsed = Number(trimmed);
    if (Number.isNaN(parsed)) return { ok: false, message: "Утгыг тоогоор оруулна уу" };
    return { ok: true, value: parsed };
  }
  const trimmed = raw.trim();
  if (!trimmed) return { ok: false, message: "JSON утгыг бөглөнө үү" };
  try {
    return { ok: true, value: JSON.parse(trimmed) as unknown };
  } catch {
    return { ok: false, message: "JSON бүтэц буруу байна" };
  }
}
