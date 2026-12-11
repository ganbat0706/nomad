"use client";

import { useState } from "react";
import { ShieldAlert } from "lucide-react";

import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { GeneralSettings } from "@/components/settings/general-settings";
import { ShippingMethodTable } from "@/components/settings/shipping-method-table";
import { TabBar, type TabItem } from "@/components/tabs";
import { hasPermission } from "@/lib/permissions";

type TabId = "general" | "shipping";

/** Тохиргооны хуудас — Ерөнхий тохиргоо ба Хүргэлтийн арга. */
export function SettingsView({ permissions }: { permissions: string[] }) {
  const tabs: TabItem<TabId>[] = [];
  if (hasPermission(permissions, "setting.list")) {
    tabs.push({ id: "general", label: "Ерөнхий тохиргоо" });
  }
  if (hasPermission(permissions, "shippingMethod.list")) {
    tabs.push({ id: "shipping", label: "Хүргэлтийн арга" });
  }

  const [active, setActive] = useState<TabId>(tabs[0]?.id ?? "general");

  if (tabs.length === 0) {
    return (
      <>
        <PageHeader title="Тохиргоо" />
        <div className="panel">
          <EmptyState
            icon={ShieldAlert}
            title="Харах эрх алга"
            description="Танд тохиргоо харах эрх олгогдоогүй байна. Админтай холбогдоно уу."
          />
        </div>
      </>
    );
  }

  const current = tabs.some((tab) => tab.id === active) ? active : tabs[0].id;

  return (
    <>
      <PageHeader
        title="Тохиргоо"
        description="Дэлгүүрийн ерөнхий тохиргоо болон хүргэлтийн аргуудыг эндээс удирдана."
        tabs={
          <TabBar items={tabs} value={current} onChange={setActive} label="Тохиргооны хэсэг" />
        }
      />

      {current === "general" ? (
        <GeneralSettings permissions={permissions} />
      ) : (
        <ShippingMethodTable permissions={permissions} />
      )}
    </>
  );
}
