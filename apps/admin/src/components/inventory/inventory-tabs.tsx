"use client";

import { usePathname } from "next/navigation";

import { TabLinks } from "@/components/tabs";

/** Үлдэгдэл ↔ Агуулахын хооронд шилжих таб. Эрхгүй табыг нуудаг. */
export function InventoryTabs({ showWarehouses }: { showWarehouses: boolean }) {
  const pathname = usePathname();
  const tabs = [
    { href: "/inventory", label: "Үлдэгдэл" },
    ...(showWarehouses ? [{ href: "/inventory/warehouses", label: "Агуулах" }] : []),
  ];

  return <TabLinks items={tabs} pathname={pathname} label="Агуулахын хэсгүүд" />;
}
