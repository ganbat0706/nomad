import { Badge } from "@/components/ui/badge";
import { addressLine } from "@/app/(dashboard)/orders/_lib/order";
import type { CustomerAddress } from "@/app/(dashboard)/customers/_lib/customer";

/** Хэрэглэгчийн хадгалсан хаягууд. Order нь хаягийн хуулбарыг авдаг. */
export function CustomerAddresses({
  addresses,
}: {
  addresses: CustomerAddress[];
}) {
  return (
    <section className="panel p-4" aria-label="Addresses">
      <h2 className="text-sm font-semibold text-ink">
        Address ({addresses.length})
      </h2>

      {addresses.length === 0 ? (
        <p className="mt-2 text-sm text-muted">
          This customer has not saved an address.
        </p>
      ) : (
        <ul className="mt-3 space-y-2">
          {addresses.map((address) => (
            <li key={address.id} className="rounded-md border border-line p-3">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-sm font-medium text-ink">
                  {address.receiverName || "—"}
                </p>
                {address.isDefault ? <Badge tone="info">Default</Badge> : null}
              </div>
              {address.phone ? (
                <p className="text-xs text-muted">{address.phone}</p>
              ) : null}
              <p className="mt-1 text-sm text-ink-soft">
                {addressLine([
                  address.province,
                  address.district,
                  address.khoroo,
                  address.detail,
                ]) || "—"}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
