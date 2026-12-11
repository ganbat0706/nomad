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
 * Хэрэглэгчийн үндсэн мэдээлэл ба "Close / Enable" үйлдэл.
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
          (disabled ? "Account enabled." : "Account disabled."),
      );
      setConfirmOpen(false);
      router.refresh();
    } catch (cause) {
      toast.error(errorMessage(cause));
    }
  }

  return (
    <section className="panel p-4" aria-label="Customer details">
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
            {disabled ? "Enable account" : "Disable account"}
          </Button>
        ) : null}
      </div>

      <dl className="mt-4 grid gap-3 border-t border-line pt-4 sm:grid-cols-2">
        <Row label="Email" value={customer.email || "—"} />
        <Row label="Phone" value={customer.phone || "—"} />
        <Row label="Registered" value={formatDateTime(customer.createdAt)} />
        <Row
          label="Last sign-in"
          value={customer.lastLoginAt ? formatDateTime(customer.lastLoginAt) : "—"}
        />
        <Row
          label="Email verification"
          value={
            customer.emailVerifiedAt
              ? formatDateTime(customer.emailVerifiedAt)
              : "Unverified"
          }
        />
        <Row label="Language" value={customer.locale === "en" ? "English" : "Mongolian"} />
      </dl>

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={toggleDisabled}
        title={disabled ? "Enable this account?" : "Disable this account?"}
        description={
          disabled
            ? "The customer will be able to sign in and place orders again."
            : "The customer will no longer be able to sign in. Their past orders are kept."
        }
        confirmLabel={disabled ? "Enable" : "Close"}
        cancelLabel="Cancel"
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
