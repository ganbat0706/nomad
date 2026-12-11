"use client";

import { useState } from "react";
import { toast } from "sonner";

import { FormField } from "@/components/form-field";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { apiFetch, errorMessage } from "@/lib/api";
import type {
  ProductVariant,
  VariantGeneratePayload,
} from "@/app/(dashboard)/products/types";

/**
 * `POST /core/product/variant/generate` — сонголтын бүх хослолоор хувилбар
 * үүсгэнэ. Аль хэдийн байгаа хослолыг backend алгасдаг тул дахин дуудаж
 * болно. SKU угтвар хоосон бол барааны slug-ийг ашиглана.
 */
export function VariantGenerateDialog({
  open,
  onClose,
  productId,
  defaultSkuPrefix,
  defaultPrice,
  onGenerated,
}: {
  open: boolean;
  onClose: () => void;
  productId: string;
  defaultSkuPrefix: string;
  defaultPrice: number;
  onGenerated: () => void;
}) {
  const [skuPrefix, setSkuPrefix] = useState(defaultSkuPrefix.toUpperCase());
  const [price, setPrice] = useState(defaultPrice);
  const [loading, setLoading] = useState(false);

  async function handleGenerate() {
    setLoading(true);
    try {
      const payload: VariantGeneratePayload = {
        productId,
        skuPrefix: skuPrefix.trim(),
        price: Number.isFinite(price) && price > 0 ? price : 0,
        compareAtPrice: 0,
      };
      const response = await apiFetch<ProductVariant[]>("/core/product/variant/generate", {
        method: "POST",
        body: payload,
      });
      toast.success(
        response.responseMsg
          ? `${response.responseMsg} (${response.count ?? 0} хувилбар)`
          : "Хувилбарууд үүслээ",
      );
      onGenerated();
      onClose();
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog
      open={open}
      onClose={loading ? () => undefined : onClose}
      title="Хослолоор хувилбар үүсгэх"
      description="Сонголтуудын бүх хослолоор (жишээ нь Size × Color) хувилбар үүснэ. Өмнө нь үүссэн хослолууд давхардахгүй."
      footer={
        <>
          <Button type="button" variant="secondary" onClick={onClose} disabled={loading}>
            Болих
          </Button>
          <Button type="button" onClick={handleGenerate} loading={loading}>
            Үүсгэх
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <FormField
          label="SKU угтвар"
          htmlFor="skuPrefix"
          hint="Хоосон орхивол барааны slug-ийг томоор ашиглана."
        >
          <Input
            id="skuPrefix"
            value={skuPrefix}
            autoComplete="off"
            spellCheck={false}
            placeholder="HOD-001"
            onChange={(event) => setSkuPrefix(event.target.value)}
          />
        </FormField>

        <FormField
          label="Үндсэн үнэ (₮)"
          htmlFor="generatePrice"
          hint="0 орхивол барааны эхлэх үнийг авна."
        >
          <Input
            id="generatePrice"
            type="number"
            min={0}
            step={1}
            inputMode="numeric"
            value={Number.isFinite(price) ? price : 0}
            onChange={(event) => setPrice(event.target.valueAsNumber)}
          />
        </FormField>
      </div>
    </Dialog>
  );
}
