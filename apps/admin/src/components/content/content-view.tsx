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
 * Контентын хуудас — Баннер ба Хуудас хоёр таб. Эрхгүй табыг нуудаг
 * (идэвхгүй болгодоггүй) — энэ төслийн горим.
 */
export function ContentView({ permissions }: { permissions: string[] }) {
  const tabs: TabItem<TabId>[] = [];
  if (hasPermission(permissions, "banner.list")) tabs.push({ id: "banners", label: "Баннер" });
  if (hasPermission(permissions, "cmsPage.list")) tabs.push({ id: "pages", label: "Хуудас" });

  const [active, setActive] = useState<TabId>(tabs[0]?.id ?? "banners");

  if (tabs.length === 0) {
    return (
      <>
        <PageHeader title="Контент" />
        <div className="panel">
          <EmptyState
            icon={ShieldAlert}
            title="Харах эрх алга"
            description="Танд контент удирдах эрх олгогдоогүй байна. Админтай холбогдоно уу."
          />
        </div>
      </>
    );
  }

  const current = tabs.some((tab) => tab.id === active) ? active : tabs[0].id;

  return (
    <>
      <PageHeader
        title="Контент"
        description="Нүүр хуудасны баннер болон дэлгүүрийн статик хуудсуудыг эндээс удирдана."
        tabs={
          <TabBar items={tabs} value={current} onChange={setActive} label="Контентын хэсэг" />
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
