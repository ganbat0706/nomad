"use client";

import { useState } from "react";

import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { RoleTable } from "@/components/staff/role-table";
import { UserTable } from "@/components/staff/user-table";
import { TabBar, type TabItem } from "@/components/tabs";
import { hasPermission } from "@/lib/permissions";
import { ShieldAlert } from "lucide-react";

type Tab = "users" | "roles";

/**
 * Ажилтан ба дүрийн хоёр таб. Эрхгүй таб огт харагдахгүй — хоосон дэлгэц
 * харуулахаас илүү ойлгомжтой.
 */
export function StaffView({
  permissions,
  currentUserId,
}: {
  permissions: string[];
  currentUserId: string;
}) {
  const canSeeUsers = hasPermission(permissions, "user.list");
  const canSeeRoles = hasPermission(permissions, "role.list");
  const [tab, setTab] = useState<Tab>(canSeeUsers ? "users" : "roles");

  const visible: TabItem<Tab>[] = [
    ...(canSeeUsers ? [{ id: "users" as const, label: "Ажилтан" }] : []),
    ...(canSeeRoles ? [{ id: "roles" as const, label: "Дүр ба эрх" }] : []),
  ];

  if (visible.length === 0) {
    return (
      <>
        <PageHeader title="Ажилтан" />
        <div className="panel">
          <EmptyState
            icon={ShieldAlert}
            title="Хандах эрх алга"
            description="Ажилтан болон дүрийн мэдээлэл харах эрх танд олгогдоогүй байна. Системийн админд хандана уу."
          />
        </div>
      </>
    );
  }

  const current = visible.some((item) => item.id === tab) ? tab : visible[0].id;

  return (
    <>
      <PageHeader
        title="Ажилтан"
        description="Системд нэвтрэх ажилтнууд болон тэдний эрхийг эндээс удирдана."
        tabs={
          <TabBar items={visible} value={current} onChange={setTab} label="Ажилтны хэсэг" />
        }
      />

      {current === "users" && canSeeUsers ? (
        <UserTable permissions={permissions} currentUserId={currentUserId} />
      ) : null}
      {current === "roles" && canSeeRoles ? <RoleTable permissions={permissions} /> : null}
    </>
  );
}
