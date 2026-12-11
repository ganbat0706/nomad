"use client";

import { usePathname } from "next/navigation";

import { TabLinks } from "@/components/tabs";

/** Stock ↔ Агуулахын хооронд шилжих таб. Permissionsгүй табыг нуудаг. */
export function InventoryTabs({ showWarehouses }: { showWarehouses: boolean }) {
  const pathname = usePathname();
  const tabs = [
    { href: "/inventory", label: "Stock" },
    ...(showWarehouses ? [{ href: "/inventory/warehouses", label: "Warehouses" }] : []),
  ];

  return <TabLinks items={tabs} pathname={pathname} label="Inventory sections" />;
}
