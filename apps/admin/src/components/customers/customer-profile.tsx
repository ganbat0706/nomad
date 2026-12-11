"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { ConfirmDialog } from "@/components/confirm-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { apiUpdate, errorMessage } from "@/lib/api";
import { formatDateTime } from "@/lib/format";
import {
  customerStatusLabel,
  type Customer,
} from "@/app/(dashboard)/customers/_lib/customer";

/**
 * Хэрэглэгчийн үндсэн мэдээлэл ба "Хаах / Нээх" үйлдэл.
 * `PUT /core/customer/:id` — зөвхөн `isDisabled`-ийг илгээнэ, бусад талбарыг
 * хөндөхгүй (backend nil талбарыг хэвээр үлдээнэ). Эрх: `customer.update`.
 */
export function CustomerProfile({
  customer,
  canUpdate,
}: {
  customer: Customer;
  canUpdate: boolean;
}) {
  const router = useRouter();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const disabled = customer.isDisabled;

  async function toggleDisabled() {
    try {
      const response = await apiUpdate<Customer>("customer", customer.id, {
        isDisabled: !disabled,
      });
      toast.success(
        response.responseMsg ||
          (disabled ? "Хэрэглэгч нээгдлээ." : "Хэрэглэгч хаагдлаа."),
      );
      setConfirmOpen(false);
      router.refresh();
    } catch (cause) {
      toast.error(errorMessage(cause));
    }
  }

  return (
    <section className="panel p-4" aria-label="Хэрэглэгчийн мэдээлэл">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h2 className="text-base font-semibold text-ink">
            {customer.name.trim() || customer.email}
          </h2>
          <Badge tone={disabled ? "neutral" : "success"}>
            {customerStatusLabel(disabled)}
          </Badge>
        </div>
        {canUpdate ? (
          <Button
            type="button"
            size="sm"
            variant={disabled ? "primary" : "danger"}
            onClick={() => setConfirmOpen(true)}
          >
            {disabled ? "Данс нээх" : "Данс хаах"}
          </Button>
        ) : null}
      </div>

      <dl className="mt-4 grid gap-3 border-t border-line pt-4 sm:grid-cols-2">
        <Row label="И-мэйл" value={customer.email || "—"} />
        <Row label="Утас" value={customer.phone || "—"} />
        <Row label="Бүртгүүлсэн" value={formatDateTime(customer.createdAt)} />
        <Row
          label="Сүүлд нэвтэрсэн"
          value={customer.lastLoginAt ? formatDateTime(customer.lastLoginAt) : "—"}
        />
        <Row
          label="И-мэйл баталгаажуулалт"
          value={
            customer.emailVerifiedAt
              ? formatDateTime(customer.emailVerifiedAt)
              : "Баталгаажаагүй"
          }
        />
        <Row label="Хэл" value={customer.locale === "en" ? "Англи" : "Монгол"} />
      </dl>

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={toggleDisabled}
        title={disabled ? "Дансыг нээх үү?" : "Дансыг хаах уу?"}
        description={
          disabled
            ? "Хэрэглэгч дахин нэвтэрч, захиалга өгөх боломжтой болно."
            : "Хэрэглэгч нэвтэрч чадахгүй болно. Өмнөх захиалгууд нь хэвээр хадгалагдана."
        }
        confirmLabel={disabled ? "Нээх" : "Хаах"}
        cancelLabel="Болих"
        danger={!disabled}
      />
    </section>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="space-y-0.5">
      <dt className="t-label">{label}</dt>
      <dd className="break-words text-sm text-ink">{value}</dd>
    </div>
  );
}
