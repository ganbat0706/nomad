"use client";

import { StatusBadge } from "@/components/status-badge";
import { formatDateTime, formatNumber, formatPrice } from "@/lib/format";
import { adminColumnHelper, type AdminColumnDef } from "@/lib/table";
import { totalQuantity, type Order } from "@/app/(dashboard)/orders/_lib/order";

const helper = adminColumnHelper<Order>();

/**
 * Захиалгын жагсаалтын багана. Sort order, шүүлтийг backend хийдэг тул багана
 * бүр `display` — `id` нь backend-ийн fieldName (camelCase) -тэй тэнцүү байх
 * ёстой, эс бөгөөс эрэмбэлэх дарцаг буруу талбар руу очно.
 */
export const orderColumns: AdminColumnDef<Order>[] = [
  helper.display({
    id: "orderNumber",
    header: "Number",
    cell: ({ row }) => (
      <span className="font-medium text-ink">
        {row.original.orderNumber || "—"}
      </span>
    ),
  }),
  helper.display({
    id: "createdAt",
    header: "Date",
    cell: ({ row }) => (
      <span className="whitespace-nowrap text-muted">
        {formatDateTime(row.original.createdAt)}
      </span>
    ),
  }),
  helper.display({
    id: "customer",
    header: "Customer",
    cell: ({ row }) => {
      const order = row.original;
      const name =
        order.customer?.name?.trim() ||
        order.receiverName.trim() ||
        order.customer?.email ||
        order.customerEmail ||
        "Guest";
      const phone = order.receiverPhone || order.customer?.phone || "";
      return (
        <div className="min-w-32">
          <p className="text-ink">{name}</p>
          {phone ? <p className="text-xs text-muted">{phone}</p> : null}
        </div>
      );
    },
  }),
  helper.display({
    id: "itemCount",
    header: "Product",
    cell: ({ row }) => (
      <span className="text-muted">
        {formatNumber(totalQuantity(row.original.items))} pcs
      </span>
    ),
  }),
  helper.display({
    id: "grandTotal",
    header: "Grand total",
    cell: ({ row }) => (
      <span className="whitespace-nowrap font-medium text-ink">
        {formatPrice(row.original.grandTotal)}
      </span>
    ),
  }),
  helper.display({
    id: "status",
    header: "Status",
    cell: ({ row }) => <StatusBadge status={row.original.status} />,
  }),
  helper.display({
    id: "paymentStatus",
    header: "Payment",
    cell: ({ row }) => <StatusBadge status={row.original.paymentStatus} />,
  }),
];
