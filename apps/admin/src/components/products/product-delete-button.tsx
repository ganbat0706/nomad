"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash } from "lucide-react";
import { toast } from "sonner";

import { ConfirmDialog } from "@/components/confirm-dialog";
import { Button } from "@/components/ui/button";
import { apiDelete, errorMessage } from "@/lib/api";

/** Edit хуудасны "Delete" товч. Захиалгад орсон бараа устахгүй. */
export function ProductDeleteButton({
  productId,
  productName,
}: {
  productId: string;
  productName: string;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  async function handleDelete() {
    try {
      const response = await apiDelete("product", productId);
      toast.success(response.responseMsg || "Product deleted");
      setOpen(false);
      router.replace("/products");
      router.refresh();
    } catch (error) {
      // Backend-ийн мессеж нь "архивлах"-ыг зөвлөдөг — шууд харуулна.
      toast.error(errorMessage(error));
    }
  }

  return (
    <>
      <Button type="button" variant="secondary" size="sm" onClick={() => setOpen(true)}>
        <Trash className="size-4 text-accent" aria-hidden />
        Delete
      </Button>

      <ConfirmDialog
        open={open}
        onClose={() => setOpen(false)}
        onConfirm={handleDelete}
        title="Delete this product?"
        description={`This deletes “${productName}” along with its variants, images and translations. Products already in an order cannot be deleted — set the status to “Archived” instead.`}
      />
    </>
  );
}
