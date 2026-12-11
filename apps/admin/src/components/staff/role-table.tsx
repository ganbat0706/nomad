"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Lock, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

import {
  permissionGroupLabel,
  type PermissionGroup,
  type Role,
} from "@/app/(dashboard)/staff/_lib/staff";
import { RoleDialog } from "@/components/staff/role-dialog";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { DataTable } from "@/components/data-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { apiDelete, apiList, errorMessage } from "@/lib/api";
import { hasPermission } from "@/lib/permissions";
import { adminColumnHelper } from "@/lib/table";
import type { Sort } from "@/lib/types";

const DEFAULT_SORT: Sort = { fieldName: "label", sortType: "asc" };

/**
 * Roleүүдийн жагсаалт ба эрхийн засвар. `builtin` дүрийг backend засах ч,
 * устгах ч зөвшөөрөхгүй тул UI дээр түгжээтэй харуулна.
 */
export function RoleTable({ permissions }: { permissions: string[] }) {
  const canUpdate = hasPermission(permissions, "role.update");
  const canDelete = hasPermission(permissions, "role.delete");

  const [rows, setRows] = useState<Role[]>([]);
  const [groups, setGroups] = useState<PermissionGroup[]>([]);
  const [count, setCount] = useState(0);
  const [pageNo, setPageNo] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [sort, setSort] = useState<Sort>(DEFAULT_SORT);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [editing, setEditing] = useState<Role | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [removing, setRemoving] = useState<Role | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await apiList<Role>("role", { pageNo, pageSize, sort, filter: [] });
      setRows(result.rows);
      setCount(result.count);
    } catch (caught) {
      setError(errorMessage(caught));
      setRows([]);
      setCount(0);
    } finally {
      setLoading(false);
    }
  }, [pageNo, pageSize, sort]);

  useEffect(() => {
    void load();
  }, [load]);

  // Эрхийн сонголтыг нэг удаа татна — дүр засах цонхонд дахин дахин хэрэгтэй.
  useEffect(() => {
    let cancelled = false;
    apiList<PermissionGroup>("permission", { pageNo: 1, pageSize: 0, filter: [] })
      .then((result) => {
        if (!cancelled) setGroups(result.rows);
      })
      .catch(() => {
        // Эрхийн жагсаалт татагдахгүй бол дүр засах цонх хоосон харагдана —
        // жагсаалт өөрөө ажиллаж байгаа тул энд алдаа харуулахгүй.
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function remove() {
    if (!removing) return;
    try {
      await apiDelete("role", removing.id);
      toast.success("Role deleted");
      setRemoving(null);
      void load();
    } catch (caught) {
      toast.error(errorMessage(caught));
    }
  }

  const columns = useMemo(() => {
    const helper = adminColumnHelper<Role>();
    return helper.columns([
      helper.accessor("label", {
        header: "Name",
        cell: ({ row }) => (
          <span className="flex items-center gap-1.5">
            {row.original.label}
            {row.original.builtin ? (
              <Lock className="size-3 text-muted" aria-label="System role" />
            ) : null}
          </span>
        ),
      }),
      helper.accessor("key", {
        header: "Key",
        cell: (info) => <span className="font-mono text-xs">{info.getValue()}</span>,
      }),
      helper.display({
        id: "permissions",
        header: "Permissions",
        cell: ({ row }) => {
          const keys = row.original.permissions ?? [];
          const byGroup = new Set(
            keys.map((key) => key.split(".")[0]).map((entity) => entityGroup(groups, entity)),
          );
          return (
            <div className="flex flex-wrap items-center gap-1">
              <Badge tone="info">{keys.length} permissions</Badge>
              {[...byGroup]
                .filter(Boolean)
                .slice(0, 3)
                .map((group) => (
                  <span key={group} className="text-xs text-muted">
                    {permissionGroupLabel(group)}
                  </span>
                ))}
            </div>
          );
        },
      }),
      helper.display({
        id: "actions",
        header: "",
        cell: ({ row }) => (
          <div className="row-actions flex justify-end gap-1">
            {canUpdate ? (
              <Button
                variant="ghost"
                size="icon"
                aria-label={row.original.builtin ? "View permissions" : "Edit role"}
                onClick={() => {
                  setEditing(row.original);
                  setDialogOpen(true);
                }}
              >
                <Pencil className="size-4" />
              </Button>
            ) : null}
            {canDelete && !row.original.builtin ? (
              <Button
                variant="ghost"
                size="icon"
                aria-label="Delete role"
                onClick={() => setRemoving(row.original)}
              >
                <Trash2 className="size-4" />
              </Button>
            ) : null}
          </div>
        ),
      }),
    ]);
  }, [canUpdate, canDelete, groups]);

  return (
    <>
      <DataTable
        toolbarActions={
          canUpdate ? (
            <Button
              type="button"
              size="sm"
              onClick={() => {
                setEditing(null);
                setDialogOpen(true);
              }}
            >
              <Plus className="size-4" aria-hidden />
              New role
            </Button>
          ) : null
        }
        columns={columns}
        rows={rows}
        count={count}
        pageNo={pageNo}
        pageSize={pageSize}
        onPageChange={setPageNo}
        onPageSizeChange={(size) => {
          setPageSize(size);
          setPageNo(1);
        }}
        sortableFields={["label", "key"]}
        sort={sort}
        onSortChange={(next) => {
          setSort(next);
          setPageNo(1);
        }}
        loading={loading}
        error={error}
        onRetry={() => void load()}
        emptyTitle="No roles"
        emptyDescription="Create a role first to grant permissions to staff."
        getRowId={(row) => row.id}
      />

      <RoleDialog
        open={dialogOpen}
        role={editing}
        groups={groups}
        onClose={() => setDialogOpen(false)}
        onSaved={() => {
          setDialogOpen(false);
          void load();
        }}
      />

      <ConfirmDialog
        open={Boolean(removing)}
        title="Delete role"
        description={`Delete the role “${removing?.label ?? ""}”? The backend will refuse while staff are still assigned to it.`}
        confirmLabel="Delete"
        danger
        onConfirm={() => void remove()}
        onClose={() => setRemoving(null)}
      />
    </>
  );
}

/** Эрхийн түлхүүрийн entity хэсгээс аль бүлэгт хамаарахыг олно. */
function entityGroup(groups: PermissionGroup[], entity: string): string {
  for (const group of groups) {
    if (group.permissions.some((p) => p.key.split(".")[0] === entity)) return group.group;
  }
  return "";
}
