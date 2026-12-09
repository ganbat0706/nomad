import { CheckoutSection, TextField } from "@/components/checkout/field";
import { fieldId, type CheckoutForm, type FieldName, type FormErrors } from "@/components/checkout/validation";

export interface SectionProps {
  form: CheckoutForm;
  errors: FormErrors;
  onChange: (name: FieldName, value: string) => void;
}

export function ContactSection({ form, errors, onChange }: SectionProps) {
  return (
    <CheckoutSection step="01" title="Contact">
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          id={fieldId("email")}
          label="Email"
          type="email"
          inputMode="email"
          autoComplete="email"
          value={form.email}
          error={errors.email}
          hint="Your order confirmation will be sent here"
          onChange={(e) => onChange("email", e.target.value)}
        />
        <TextField
          id={fieldId("phone")}
          label="Phone number"
          type="tel"
          inputMode="numeric"
          autoComplete="tel-national"
          maxLength={8}
          placeholder="99001122"
          value={form.phone}
          error={errors.phone}
          onChange={(e) => onChange("phone", e.target.value.replace(/\D/g, ""))}
        />
      </div>
    </CheckoutSection>
  );
}
