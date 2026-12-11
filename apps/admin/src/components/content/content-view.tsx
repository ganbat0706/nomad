"use client";

import { useState } from "react";
import { ShieldAlert } from "lucide-react";

import { BannerTable } from "@/components/content/banner-table";
import { CmsPageTable } from "@/components/content/cms-page-table";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { TabBar, type TabItem } from "@/components/tabs";
import { hasPermission } from "@/lib/permissions";

type TabId = "banners" | "pages";

/**
 * Contentын хуудас — Banner ба Page хоёр таб. Permissionsгүй табыг нуудаг
 * (идэвхгүй болгодоггүй) — энэ төслийн горим.
 */
export function ContentView({ permissions }: { permissions: string[] }) {
  const tabs: TabItem<TabId>[] = [];
  if (hasPermission(permissions, "banner.list")) tabs.push({ id: "banners", label: "Banners" });
  if (hasPermission(permissions, "cmsPage.list")) tabs.push({ id: "pages", label: "Pages" });

  const [active, setActive] = useState<TabId>(tabs[0]?.id ?? "banners");

  if (tabs.length === 0) {
    return (
      <>
        <PageHeader title="Content" />
        <div className="panel">
          <EmptyState
            icon={ShieldAlert}
            title="No access"
            description="You do not have permission to manage content. Contact your administrator."
          />
        </div>
      </>
    );
  }

  const current = tabs.some((tab) => tab.id === active) ? active : tabs[0].id;

  return (
    <>
      <PageHeader
        title="Content"
        description="Manage homepage banners and static store pages here."
        tabs={
          <TabBar items={tabs} value={current} onChange={setActive} label="Content sections" />
        }
      />

      {current === "banners" ? (
        <BannerTable permissions={permissions} />
      ) : (
        <CmsPageTable permissions={permissions} />
      )}
    </>
  );
}
