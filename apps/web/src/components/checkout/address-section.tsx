import { MapPin } from "lucide-react";
import { site } from "@/lib/site";
import { CheckoutSection, SelectField, TextField, TextareaField } from "@/components/checkout/field";
import { PROVINCES, UB_DISTRICTS, ULAANBAATAR } from "@/components/checkout/checkout-data";
import { fieldId } from "@/components/checkout/validation";
import type { SectionProps } from "@/components/checkout/contact-section";

export function AddressSection({ form, errors, onChange }: SectionProps) {
  const isPickup = form.shippingMethod === "pickup";
  const isUb = form.province === ULAANBAATAR;

  return (
    <CheckoutSection step="02" title={isPickup ? "Recipient" : "Shipping address"}>
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          id={fieldId("lastName")}
          label="Last name"
          autoComplete="family-name"
          value={form.lastName}
          error={errors.lastName}
          onChange={(e) => onChange("lastName", e.target.value)}
        />
        <TextField
          id={fieldId("firstName")}
          label="First name"
          autoComplete="given-name"
          value={form.firstName}
          error={errors.firstName}
          onChange={(e) => onChange("firstName", e.target.value)}
        />
        <TextField
          id={fieldId("recipientPhone")}
          label="Recipient phone"
          optional
          type="tel"
          inputMode="numeric"
          maxLength={8}
          hint="If different from your contact number"
          value={form.recipientPhone}
          error={errors.recipientPhone}
          onChange={(e) => onChange("recipientPhone", e.target.value.replace(/\D/g, ""))}
          className="sm:col-span-2"
        />

        {isPickup ? (
          <p className="flex items-start gap-3 border border-line bg-ivory p-4 text-sm sm:col-span-2">
            <MapPin className="mt-0.5 size-4 shrink-0 text-muted" aria-hidden />
            <span>
              Pick up your order at the <span className="font-medium">{site.name}</span> store:
              <br />
              <span className="text-muted">{site.address}</span>
            </span>
          </p>
        ) : (
          <>
            <SelectField
              id={fieldId("province")}
              label="Province / City"
              options={PROVINCES}
              value={form.province}
              error={errors.province}
              onChange={(e) => onChange("province", e.target.value)}
            />
            {isUb ? (
              <SelectField
                id={fieldId("district")}
                label="District"
                options={UB_DISTRICTS}
                value={form.district}
                error={errors.district}
                onChange={(e) => onChange("district", e.target.value)}
              />
            ) : (
              <TextField
                id={fieldId("district")}
                label="Soum"
                autoComplete="address-level2"
                value={form.district}
                error={errors.district}
                onChange={(e) => onChange("district", e.target.value)}
              />
            )}
            <TextField
              id={fieldId("khoroo")}
              label={isUb ? "Khoroo" : "Bag"}
              inputMode="numeric"
              value={form.khoroo}
              error={errors.khoroo}
              onChange={(e) => onChange("khoroo", e.target.value)}
            />
            <TextField
              id={fieldId("street")}
              label="Street address"
              autoComplete="street-address"
              placeholder="Neighborhood, building, entrance, apartment"
              value={form.street}
              error={errors.street}
              onChange={(e) => onChange("street", e.target.value)}
              className="sm:col-span-2"
            />
            <TextareaField
              id={fieldId("note")}
              label="Order notes"
              optional
              placeholder="Door code, preferred delivery time, etc."
              value={form.note}
              onChange={(e) => onChange("note", e.target.value)}
              className="sm:col-span-2"
            />
          </>
        )}
      </div>
    </CheckoutSection>
  );
}
