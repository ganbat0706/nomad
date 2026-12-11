"use client";

import { StatusBadge } from "@/components/status-badge";
import { formatDateTime, formatNumber, formatPrice } from "@/lib/format";
import { adminColumnHelper, type AdminColumnDef } from "@/lib/table";
import { totalQuantity, type Order } from "@/app/(dashboard)/orders/_lib/order";

const helper = adminColumnHelper<Order>();

/**
 * Захиалгын жагсаалтын багана. Эрэмбэ, шүүлтийг backend хийдэг тул багана
 * бүр `display` — `id` нь backend-ийн fieldName (camelCase) -тэй тэнцүү байх
 * ёстой, эс бөгөөс эрэмбэлэх дарцаг буруу талбар руу очно.
 */
export const orderColumns: AdminColumnDef<Order>[] = [
  helper.display({
    id: "orderNumber",
    header: "Дугаар",
    cell: ({ row }) => (
      <span className="font-medium text-ink">
        {row.original.orderNumber || "—"}
      </span>
    ),
  }),
  helper.display({
    id: "createdAt",
    header: "Огноо",
    cell: ({ row }) => (
      <span className="whitespace-nowrap text-muted">
        {formatDateTime(row.original.createdAt)}
      </span>
    ),
  }),
  helper.display({
    id: "customer",
    header: "Хэрэглэгч",
    cell: ({ row }) => {
      const order = row.original;
      const name =
        order.customer?.name?.trim() ||
        order.receiverName.trim() ||
        order.customer?.email ||
        order.customerEmail ||
        "Зочин";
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
    header: "Бараа",
    cell: ({ row }) => (
      <span className="text-muted">
        {formatNumber(totalQuantity(row.original.items))} ш
      </span>
    ),
  }),
  helper.display({
    id: "grandTotal",
    header: "Нийт дүн",
    cell: ({ row }) => (
      <span className="whitespace-nowrap font-medium text-ink">
        {formatPrice(row.original.grandTotal)}
      </span>
    ),
  }),
  helper.display({
    id: "status",
    header: "Төлөв",
    cell: ({ row }) => <StatusBadge status={row.original.status} />,
  }),
  helper.display({
    id: "paymentStatus",
    header: "Төлбөр",
    cell: ({ row }) => <StatusBadge status={row.original.paymentStatus} />,
  }),
];
