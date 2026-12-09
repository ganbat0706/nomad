import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/cn";
import { CheckoutSection } from "@/components/checkout/field";
import {
  SHIPPING_METHODS,
  isShippingAvailable,
  shippingCost,
  type ShippingMethodId,
} from "@/components/checkout/checkout-data";
import { fieldId } from "@/components/checkout/validation";
import type { SectionProps } from "@/components/checkout/contact-section";

export function ShippingSection({ form, onChange, subtotal }: SectionProps & { subtotal: number }) {
  return (
    <CheckoutSection step="03" title="Delivery method">
      <fieldset>
        <legend className="sr-only">Choose a delivery method</legend>
        <div className="divide-y divide-line border border-line">
          {SHIPPING_METHODS.map((method, i) => {
            const available = isShippingAvailable(method.id, form.province);
            const cost = shippingCost(method.id, subtotal);
            const checked = form.shippingMethod === method.id;
            return (
              <OptionRow
                key={method.id}
                id={i === 0 ? fieldId("shippingMethod") : `${fieldId("shippingMethod")}-${method.id}`}
                name="shippingMethod"
                value={method.id}
                checked={checked}
                disabled={!available}
                title={method.name}
                description={available ? method.description : `${method.description} — not available for this address`}
                trailing={cost === 0 ? "Free" : formatPrice(cost)}
                onSelect={() => onChange("shippingMethod", method.id satisfies ShippingMethodId)}
              />
            );
          })}
        </div>
      </fieldset>
    </CheckoutSection>
  );
}

/** Радио сонголтын мөр — хүргэлт, төлбөрийн хэсэг хоёулаа ашиглана */
export function OptionRow({
  id,
  name,
  value,
  checked,
  disabled,
  title,
  description,
  trailing,
  onSelect,
  children,
}: {
  id: string;
  name: string;
  value: string;
  checked: boolean;
  disabled?: boolean;
  title: string;
  description: string;
  trailing?: string;
  onSelect: () => void;
  children?: React.ReactNode;
}) {
  return (
    <div className={cn("transition-colors", checked && "bg-bone")}>
      <label
        htmlFor={id}
        className={cn(
          "flex cursor-pointer items-start gap-4 p-4",
          disabled && "cursor-not-allowed opacity-40",
        )}
      >
        <input
          id={id}
          type="radio"
          name={name}
          value={value}
          checked={checked}
          disabled={disabled}
          onChange={onSelect}
          className="mt-0.5 size-4 shrink-0 accent-ink"
        />
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="text-sm font-medium">{title}</span>
          <span className="text-xs text-muted">{description}</span>
        </span>
        {trailing && (
          <span className={cn("shrink-0 text-sm tabular-nums", trailing === "Free" && "text-success")}>
            {trailing}
          </span>
        )}
      </label>
      {checked && children && <div className="px-4 pb-4 pl-12">{children}</div>}
    </div>
  );
}
