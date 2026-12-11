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

/** Settingны хуудас — General settings ба Shipping method. */
export function SettingsView({ permissions }: { permissions: string[] }) {
  const tabs: TabItem<TabId>[] = [];
  if (hasPermission(permissions, "setting.list")) {
    tabs.push({ id: "general", label: "General settings" });
  }
  if (hasPermission(permissions, "shippingMethod.list")) {
    tabs.push({ id: "shipping", label: "Shipping methods" });
  }

  const [active, setActive] = useState<TabId>(tabs[0]?.id ?? "general");

  if (tabs.length === 0) {
    return (
      <>
        <PageHeader title="Settings" />
        <div className="panel">
          <EmptyState
            icon={ShieldAlert}
            title="No access"
            description="You do not have permission to view settings. Contact your administrator."
          />
        </div>
      </>
    );
  }

  const current = tabs.some((tab) => tab.id === active) ? active : tabs[0].id;

  return (
    <>
      <PageHeader
        title="Settings"
        description="Manage general store settings and shipping methods here."
        tabs={
          <TabBar items={tabs} value={current} onChange={setActive} label="Settings sections" />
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
