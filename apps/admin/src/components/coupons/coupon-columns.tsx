"use client";

import { Pencil, Trash2 } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/format";
import type { AdminColumnDef } from "@/lib/table";

import {
  COUPON_STATE_META,
  couponPeriodText,
  couponState,
  couponUsageText,
  couponValueText,
} from "./coupon-state";
import { couponTypeLabel, type Coupon } from "./types";

export function CouponStateBadge({ coupon }: { coupon: Coupon }) {
  const meta = COUPON_STATE_META[couponState(coupon)];
  return (
    <Badge tone={meta.tone} dot>
      {meta.label}
    </Badge>
  );
}

export function couponColumns({
  canUpdate,
  canDelete,
  onEdit,
  onDelete,
}: {
  canUpdate: boolean;
  canDelete: boolean;
  onEdit: (coupon: Coupon) => void;
  onDelete: (coupon: Coupon) => void;
}): AdminColumnDef<Coupon>[] {
  const columns: AdminColumnDef<Coupon>[] = [
    {
      id: "code",
      header: "Code",
      cell: ({ row }) => (
        <span className="font-mono text-sm font-medium text-ink">{row.original.code}</span>
      ),
    },
    {
      id: "type",
      header: "Type",
      cell: ({ row }) => <span className="text-ink-soft">{couponTypeLabel(row.original.type)}</span>,
    },
    {
      id: "value",
      header: "Value",
      cell: ({ row }) => (
        <span className="font-medium tabular-nums text-ink">{couponValueText(row.original)}</span>
      ),
    },
    {
      id: "minSubtotal",
      header: "Minimum subtotal",
      cell: ({ row }) => (
        <span className="tabular-nums text-ink-soft">
          {row.original.minSubtotal > 0 ? formatPrice(row.original.minSubtotal) : "—"}
        </span>
      ),
    },
    {
      id: "endsAt",
      header: "Period",
      cell: ({ row }) => (
        <span className="whitespace-nowrap text-ink-soft">{couponPeriodText(row.original)}</span>
      ),
    },
    {
      id: "usedCount",
      header: "Used",
      cell: ({ row }) => (
        <span className="tabular-nums text-ink-soft">{couponUsageText(row.original)}</span>
      ),
    },
    {
      id: "state",
      header: "Status",
      cell: ({ row }) => <CouponStateBadge coupon={row.original} />,
    },
  ];

  if (canUpdate || canDelete) {
    columns.push({
      id: "actions",
      header: "Actions",
      cell: ({ row }) => (
        <div className="row-actions flex items-center justify-end gap-1.5">
          {canUpdate ? (
            <Button
              variant="secondary"
              size="icon"
              type="button"
              aria-label={`Edit code ${row.original.code}`}
              onClick={() => onEdit(row.original)}
            >
              <Pencil className="size-4" aria-hidden />
            </Button>
          ) : null}
          {canDelete ? (
            <Button
              variant="secondary"
              size="icon"
              type="button"
              aria-label={`Delete code ${row.original.code}`}
              onClick={() => onDelete(row.original)}
            >
              <Trash2 className="size-4 text-accent" aria-hidden />
            </Button>
          ) : null}
        </div>
      ),
    });
  }

  return columns;
}
