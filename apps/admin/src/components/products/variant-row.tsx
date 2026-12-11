"use client";

import { useState } from "react";
import { Save, Trash } from "lucide-react";
import { toast } from "sonner";

import { ConfirmDialog } from "@/components/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { apiDelete, apiUpdate, errorMessage } from "@/lib/api";
import {
  variantOptionValues,
  type ProductVariant,
  type VariantUpdatePayload,
} from "@/app/(dashboard)/products/types";

type RowValues = {
  sku: string;
  price: number;
  compareAtPrice: number;
  isDisabled: boolean;
};

function toRowValues(variant: ProductVariant): RowValues {
  return {
    sku: variant.sku,
    price: variant.price,
    compareAtPrice: variant.compareAtPrice,
    isDisabled: variant.isDisabled,
  };
}

/**
 * Нэг хувилбарын мөр — мөрөн дотроо засагдана.
 * `optionValueIds`-ийг илгээхгүй тул сонголтын хослол хэвээр үлдэнэ.
 */
export function VariantRow({
  variant,
  canUpdate,
  canDelete,
  onChanged,
}: {
  variant: ProductVariant;
  canUpdate: boolean;
  canDelete: boolean;
  onChanged: () => void;
}) {
  const [values, setValues] = useState<RowValues>(() => toRowValues(variant));
  const [saving, setSaving] = useState(false);
  const [confirming, setConfirming] = useState(false);

  const original = toRowValues(variant);
  const dirty =
    values.sku !== original.sku ||
    values.price !== original.price ||
    values.compareAtPrice !== original.compareAtPrice ||
    values.isDisabled !== original.isDisabled;

  async function handleSave() {
    if (values.sku.trim() === "") {
      toast.error("Хувилбарын SKU заавал бөглөнө");
      return;
    }
    setSaving(true);
    try {
      const payload: VariantUpdatePayload = {
        sku: values.sku.trim(),
        price: Number.isFinite(values.price) ? values.price : 0,
        compareAtPrice: Number.isFinite(values.compareAtPrice) ? values.compareAtPrice : 0,
        barcode: variant.barcode,
        weightGram: variant.weightGram,
        isDisabled: values.isDisabled,
        sortOrder: variant.sortOrder,
      };
      const response = await apiUpdate<ProductVariant>("product/variant", variant.id, payload);
      toast.success(response.responseMsg || "Хувилбар хадгалагдлаа");
      onChanged();
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    try {
      const response = await apiDelete("product/variant", variant.id);
      toast.success(response.responseMsg || "Хувилбар устлаа");
      setConfirming(false);
      onChanged();
    } catch (error) {
      // Захиалгад орсон хувилбарыг backend устгахгүй — мессежийг нь шууд харуулна.
      toast.error(errorMessage(error));
    }
  }

  const combination = variantOptionValues(variant);

  return (
    <tr className="border-b border-line last:border-0">
      <td className="px-3 py-2 align-middle">
        <Input
          className="h-8 w-44 font-mono text-xs"
          aria-label="SKU"
          value={values.sku}
          disabled={!canUpdate}
          onChange={(event) => setValues({ ...values, sku: event.target.value })}
        />
      </td>
      <td className="whitespace-nowrap px-3 py-2 align-middle">
        <span className="flex items-center gap-2">
          {combination.length === 0 ? (
            <span className="text-xs text-muted">—</span>
          ) : (
            combination.map((value) => (
              <span key={value.id} className="flex items-center gap-1 text-xs text-ink-soft">
                {value.hex ? (
                  <span
                    aria-hidden
                    className="size-3 rounded-full border border-line-strong"
                    style={{ backgroundColor: value.hex }}
                  />
                ) : null}
                {value.value}
              </span>
            ))
          )}
        </span>
      </td>
      <td className="px-3 py-2 align-middle">
        <Input
          className="h-8 w-28 tabular-nums"
          type="number"
          min={0}
          step={1}
          aria-label="Үнэ"
          value={Number.isFinite(values.price) ? values.price : 0}
          disabled={!canUpdate}
          onChange={(event) => setValues({ ...values, price: event.target.valueAsNumber })}
        />
      </td>
      <td className="px-3 py-2 align-middle">
        <Input
          className="h-8 w-28 tabular-nums"
          type="number"
          min={0}
          step={1}
          aria-label="Хуучин үнэ"
          value={Number.isFinite(values.compareAtPrice) ? values.compareAtPrice : 0}
          disabled={!canUpdate}
          onChange={(event) =>
            setValues({ ...values, compareAtPrice: event.target.valueAsNumber })
          }
        />
      </td>
      <td className="px-3 py-2 text-center align-middle">
        <input
          type="checkbox"
          className="size-4 rounded border-line-strong accent-ink"
          aria-label="Идэвхгүй болгох"
          checked={values.isDisabled}
          disabled={!canUpdate}
          onChange={(event) => setValues({ ...values, isDisabled: event.target.checked })}
        />
      </td>
      <td className="px-3 py-2 align-middle">
        <div className="flex items-center justify-end gap-1">
          {canUpdate ? (
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={!dirty}
              loading={saving}
              onClick={handleSave}
            >
              <Save className="size-3.5" aria-hidden />
              Хадгалах
            </Button>
          ) : null}
          {canDelete ? (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={`${variant.sku} хувилбарыг устгах`}
              onClick={() => setConfirming(true)}
            >
              <Trash className="size-4 text-accent" aria-hidden />
            </Button>
          ) : null}
        </div>

        <ConfirmDialog
          open={confirming}
          onClose={() => setConfirming(false)}
          onConfirm={handleDelete}
          title="Хувилбар устгах уу?"
          description={`"${variant.sku}" хувилбарыг устгана. Захиалгад орсон бол устахгүй — оронд нь идэвхгүй болгоно уу.`}
        />
      </td>
    </tr>
  );
}
