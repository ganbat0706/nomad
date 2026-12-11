import { formatPrice } from "@/lib/format";
import { CheckoutSection } from "@/components/checkout/field";
import { OptionRow } from "@/components/checkout/shipping-section";
import { BANK_DETAILS, PAYMENT_METHODS, type PaymentMethodId } from "@/components/checkout/checkout-data";
import { fieldId } from "@/components/checkout/validation";
import type { SectionProps } from "@/components/checkout/contact-section";

export function PaymentSection({ form, onChange, total }: SectionProps & { total: number }) {
  return (
    <CheckoutSection step="04" title="Payment method">
      <fieldset>
        <legend className="sr-only">Choose a payment method</legend>
        <div className="divide-y divide-line border border-line">
          {PAYMENT_METHODS.map((method, i) => (
            <OptionRow
              key={method.id}
              id={i === 0 ? fieldId("paymentMethod") : `${fieldId("paymentMethod")}-${method.id}`}
              name="paymentMethod"
              value={method.id}
              checked={form.paymentMethod === method.id}
              title={method.name}
              description={method.description}
              onSelect={() => onChange("paymentMethod", method.id satisfies PaymentMethodId)}
            >
              {method.id === "qpay" && <QpayPreview total={total} />}
              {method.id === "bank" && <BankDetails total={total} />}
              {method.id === "cod" && (
                <p className="text-xs text-muted">
                  Pay {formatPrice(total)} to the courier in cash or by card.
                </p>
              )}
            </OptionRow>
          ))}
        </div>
      </fieldset>
    </CheckoutSection>
  );
}

/**
 * QPay QR кодын жишээ. Бодит QR нь backend-ийн `POST /v1/checkout` хариултаас
 * (`qpay.qr_image`) ирнэ; одоогоор тогтмол загвар харуулна.
 */
function QpayPreview({ total }: { total: number }) {
  const cells = QR_PATTERN.split("").map((c) => c === "1");
  const size = 21;
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
      <svg
        viewBox={`0 0 ${size} ${size}`}
        width={132}
        height={132}
        role="img"
        aria-label="QPay QR code (sample)"
        className="shrink-0 border border-line bg-ivory p-2"
        shapeRendering="crispEdges"
      >
        {cells.map((on, i) =>
          on ? <rect key={i} x={i % size} y={Math.floor(i / size)} width={1} height={1} fill="#0d0d0d" /> : null,
        )}
      </svg>
      <div className="text-xs text-muted">
        <p className="text-sm font-medium text-ink">{formatPrice(total)}</p>
        <p className="mt-1">A real QR code is generated once your order is placed. Scan it with your banking app.</p>
        <p className="mt-1">The QR code is valid for 10 minutes.</p>
      </div>
    </div>
  );
}

function BankDetails({ total }: { total: number }) {
  const rows = [
    ["Bank", BANK_DETAILS.bank],
    ["Account number", BANK_DETAILS.account],
    ["Account name", BANK_DETAILS.holder],
    ["Amount", formatPrice(total)],
    ["Payment reference", "Order number + phone number"],
  ];
  return (
    <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1.5 text-xs">
      {rows.map(([label, value]) => (
        <div key={label} className="contents">
          <dt className="text-muted">{label}</dt>
          <dd className="font-medium">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

// 21×21 QR-ийн гурван булангийн finder pattern-тай тогтмол загвар — зөвхөн харагдац
const QR_PATTERN = [
  "111111101011001111111",
  "100000100110101000001",
  "101110101101101011101",
  "101110100010101011101",
  "101110101101001011101",
  "100000101010101000001",
  "111111101010101111111",
  "000000001101100000000",
  "101101111010110110101",
  "010010010101011001010",
  "110101111011001110111",
  "001100011010111000010",
  "111011101101001011001",
  "000000001011101101010",
  "111111101010011010111",
  "100000100101101100001",
  "101110101110010111110",
  "101110100011101001011",
  "101110101101011110100",
  "100000101010110100111",
  "111111101101001011010",
].join("");
