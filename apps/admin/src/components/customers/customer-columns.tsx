"use client";

import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/format";
import { adminColumnHelper, type AdminColumnDef } from "@/lib/table";
import {
  customerStatusLabel,
  type Customer,
} from "@/app/(dashboard)/customers/_lib/customer";

const helper = adminColumnHelper<Customer>();

/** Хэрэглэгчийн жагсаалтын багана. `id` нь backend-ийн fieldName-тэй ижил. */
export const customerColumns: AdminColumnDef<Customer>[] = [
  helper.display({
    id: "name",
    header: "Нэр",
    cell: ({ row }) => (
      <span className="font-medium text-ink">
        {row.original.name.trim() || "—"}
      </span>
    ),
  }),
  helper.display({
    id: "email",
    header: "И-мэйл",
    cell: ({ row }) => (
      <span className="text-ink-soft">{row.original.email || "—"}</span>
    ),
  }),
  helper.display({
    id: "phone",
    header: "Утас",
    cell: ({ row }) => (
      <span className="whitespace-nowrap text-muted">
        {row.original.phone || "—"}
      </span>
    ),
  }),
  helper.display({
    id: "addressCount",
    header: "Хаяг",
    cell: ({ row }) => (
      <span className="text-muted">{row.original.addresses?.length ?? 0}</span>
    ),
  }),
  helper.display({
    id: "createdAt",
    header: "Бүртгүүлсэн",
    cell: ({ row }) => (
      <span className="whitespace-nowrap text-muted">
        {formatDate(row.original.createdAt)}
      </span>
    ),
  }),
  helper.display({
    id: "isDisabled",
    header: "Төлөв",
    cell: ({ row }) => (
      <Badge tone={row.original.isDisabled ? "neutral" : "success"}>
        {customerStatusLabel(row.original.isDisabled)}
      </Badge>
    ),
  }),
];
