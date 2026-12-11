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
    header: "Name",
    cell: ({ row }) => (
      <span className="font-medium text-ink">
        {row.original.name.trim() || "—"}
      </span>
    ),
  }),
  helper.display({
    id: "email",
    header: "Email",
    cell: ({ row }) => (
      <span className="text-ink-soft">{row.original.email || "—"}</span>
    ),
  }),
  helper.display({
    id: "phone",
    header: "Phone",
    cell: ({ row }) => (
      <span className="whitespace-nowrap text-muted">
        {row.original.phone || "—"}
      </span>
    ),
  }),
  helper.display({
    id: "addressCount",
    header: "Addresses",
    cell: ({ row }) => (
      <span className="text-muted">{row.original.addresses?.length ?? 0}</span>
    ),
  }),
  helper.display({
    id: "createdAt",
    header: "Registered",
    cell: ({ row }) => (
      <span className="whitespace-nowrap text-muted">
        {formatDate(row.original.createdAt)}
      </span>
    ),
  }),
  helper.display({
    id: "isDisabled",
    header: "Status",
    cell: ({ row }) => (
      <Badge tone={row.original.isDisabled ? "neutral" : "success"} dot>
        {customerStatusLabel(row.original.isDisabled)}
      </Badge>
    ),
  }),
];
