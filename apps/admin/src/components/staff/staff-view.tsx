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
 * Staff ба дүрийн хоёр таб. Permissionsгүй таб огт харагдахгүй — хоосон дэлгэц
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
    ...(canSeeUsers ? [{ id: "users" as const, label: "Staff" }] : []),
    ...(canSeeRoles ? [{ id: "roles" as const, label: "Roles & permissions" }] : []),
  ];

  if (visible.length === 0) {
    return (
      <>
        <PageHeader title="Staff" />
        <div className="panel">
          <EmptyState
            icon={ShieldAlert}
            title="No access"
            description="You do not have permission to view staff and roles. Contact your system administrator."
          />
        </div>
      </>
    );
  }

  const current = visible.some((item) => item.id === tab) ? tab : visible[0].id;

  return (
    <>
      <PageHeader
        title="Staff"
        description="Manage the staff who can sign in and what they are allowed to do."
        tabs={
          <TabBar items={visible} value={current} onChange={setTab} label="Staff sections" />
        }
      />

      {current === "users" && canSeeUsers ? (
        <UserTable permissions={permissions} currentUserId={currentUserId} />
      ) : null}
      {current === "roles" && canSeeRoles ? <RoleTable permissions={permissions} /> : null}
    </>
  );
}
