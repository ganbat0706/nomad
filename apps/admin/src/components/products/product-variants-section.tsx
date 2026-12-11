"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Boxes, Sparkles } from "lucide-react";

import { EmptyState } from "@/components/empty-state";
import { FormSection } from "@/components/products/form-section";
import { VariantGenerateDialog } from "@/components/products/variant-generate-dialog";
import { VariantRow } from "@/components/products/variant-row";
import { Button } from "@/components/ui/button";
import type { Product } from "@/app/(dashboard)/products/types";

/**
 * Хувилбарууд — зөвхөн хадгалагдсан бараан дээр. Мөр бүр мөрөндөө засагдах
 * ба өөрчлөлт бүрийн дараа хуудсыг сервер талаас дахин уншина.
 */
export function ProductVariantsSection({
  product,
  canCreate,
  canUpdate,
  canDelete,
}: {
  product: Product;
  canCreate: boolean;
  canUpdate: boolean;
  canDelete: boolean;
}) {
  const router = useRouter();
  const [, startTransition] = useTransition();
  const [generating, setGenerating] = useState(false);

  const variants = product.variants ?? [];
  const hasOptions = (product.options ?? []).length > 0;

  function refresh() {
    startTransition(() => router.refresh());
  }

  return (
    <FormSection
      title="Хувилбар"
      description="Худалдан авагчийн сонгодог нэгж. Үнэ нь бараан дээр биш, хувилбар дээр байна."
      actions={
        canCreate && hasOptions ? (
          <Button type="button" variant="secondary" size="sm" onClick={() => setGenerating(true)}>
            <Sparkles className="size-4" aria-hidden />
            Хослолоор автоматаар үүсгэх
          </Button>
        ) : null
      }
    >
      {variants.length === 0 ? (
        <EmptyState
          icon={Boxes}
          title="Хувилбар алга"
          description={
            hasOptions
              ? "“Хослолоор автоматаар үүсгэх” товчоор бүх хослолыг нэг дор үүсгэнэ."
              : "Эхлээд “Сонголт” хэсэгт Size, Color зэрэг сонголт нэмж хадгална уу."
          }
        />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="border-b border-line bg-canvas/60">
                <th scope="col" className="t-label px-3 py-2.5 text-left">
                  SKU
                </th>
                <th scope="col" className="t-label px-3 py-2.5 text-left">
                  Сонголт
                </th>
                <th scope="col" className="t-label px-3 py-2.5 text-left">
                  Үнэ
                </th>
                <th scope="col" className="t-label px-3 py-2.5 text-left">
                  Хуучин үнэ
                </th>
                <th scope="col" className="t-label px-3 py-2.5 text-center">
                  Идэвхгүй
                </th>
                <th scope="col" className="t-label px-3 py-2.5 text-right">
                  Үйлдэл
                </th>
              </tr>
            </thead>
            <tbody>
              {variants.map((variant) => (
                <VariantRow
                  key={variant.id}
                  variant={variant}
                  canUpdate={canUpdate}
                  canDelete={canDelete}
                  onChanged={refresh}
                />
              ))}
            </tbody>
          </table>
        </div>
      )}

      {canCreate ? (
        <VariantGenerateDialog
          open={generating}
          onClose={() => setGenerating(false)}
          productId={product.id}
          defaultSkuPrefix={product.slug}
          defaultPrice={product.basePrice}
          onGenerated={refresh}
        />
      ) : null}
    </FormSection>
  );
}
