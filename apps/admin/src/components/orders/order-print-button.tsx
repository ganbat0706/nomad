"use client";

import { Printer } from "lucide-react";

import { Button } from "@/components/ui/button";

/** Захиалгыг хэвлэх — үйлдлийн товчнууд хэвлэхэд хасагдана (`print:hidden`). */
export function OrderPrintButton() {
  return (
    <Button
      type="button"
      variant="secondary"
      size="sm"
      onClick={() => window.print()}
    >
      <Printer className="size-3.5" aria-hidden />
      Хэвлэх
    </Button>
  );
}
