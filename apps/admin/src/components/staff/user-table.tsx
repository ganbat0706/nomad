"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { roleLabel, type Role, type StaffUser } from "@/app/(dashboard)/staff/_lib/staff";
import { UserDialog } from "@/components/staff/user-dialog";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { DataTable } from "@/components/data-table";
import { FilterChips } from "@/components/filter-chips";
import { StatusBadge } from "@/components/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { apiDelete, apiList, errorMessage } from "@/lib/api";
import { formatDateTime } from "@/lib/format";
import { hasPermission } from "@/lib/permissions";
import { adminColumnHelper } from "@/lib/table";
import type { Sort } from "@/lib/types";

const DEFAULT_SORT: Sort = { fieldName: "username", sortType: "asc" };

/** Ажилтнуудын жагсаалт ба CRUD. Өөрийгөө устгахыг backend хориглодог тул товчийг нуудаг. */
export function UserTable({
  permissions,
  currentUserId,
}: {
  permissions: string[];
  currentUserId: string;
}) {
  const canCreate = hasPermission(permissions, "user.create");
  const canUpdate = hasPermission(permissions, "user.update");
  const canDelete = hasPermission(permissions, "user.delete");

  const [rows, setRows] = useState<StaffUser[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [count, setCount] = useState(0);
  const [pageNo, setPageNo] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [sort, setSort] = useState<Sort>(DEFAULT_SORT);
  const [search, setSearch] = useState("");
  const [state, setState] = useState<"" | "active" | "disabled">("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [editing, setEditing] = useState<StaffUser | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [removing, setRemoving] = useState<StaffUser | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await apiList<StaffUser>("user", {
        pageNo,
        pageSize,
        sort,
        filter: [
          ...(search.trim()
            ? [{ fieldName: "name", operation: "like" as const, value: search.trim() }]
            : []),
          ...(state
            ? [
                {
                  fieldName: "active",
                  operation: "=" as const,
                  value: state === "active" ? "true" : "false",
                },
              ]
            : []),
        ],
      });
      setRows(result.rows);
      setCount(result.count);
    } catch (caught) {
      setError(errorMessage(caught));
      setRows([]);
      setCount(0);
    } finally {
      setLoading(false);
    }
  }, [pageNo, pageSize, sort, search, state]);

  useEffect(() => {
    void load();
  }, [load]);

  // Дүрийн нэрийг харуулах, сонгуулахад хэрэгтэй — нэг удаа татна.
  useEffect(() => {
    let active = true;
    apiList<Role>("role", { pageNo: 1, pageSize: 0, sort: { fieldName: "label", sortType: "asc" } })
      .then((result) => {
        if (active) setRoles(result.rows);
      })
      .catch((caught: unknown) => toast.error(errorMessage(caught)));
    return () => {
      active = false;
    };
  }, []);

  async function handleDelete() {
    if (!removing) return;
    try {
      const response = await apiDelete("user", removing.id);
      toast.success(response.responseMsg);
      setRemoving(null);
      await load();
    } catch (caught) {
      toast.error(errorMessage(caught));
    }
  }

  const columns = useMemo(() => {
    const helper = adminColumnHelper<StaffUser>();
    return helper.columns([
      helper.accessor("name", { header: "Name" }),
      helper.accessor("username", {
        header: "Username",
        cell: (info) => <span className="font-mono text-xs">{info.getValue()}</span>,
      }),
      helper.display({
        id: "roles",
        header: "Role",
        cell: ({ row }) => (
          <div className="flex flex-wrap gap-1">
            {(row.original.roles ?? []).map((key) => (
              <Badge key={key} tone="info">
                {roleLabel(roles, key)}
              </Badge>
            ))}
            {(row.original.roles ?? []).length === 0 ? (
              <span className="text-xs text-muted">No role assigned</span>
            ) : null}
          </div>
        ),
      }),
      helper.accessor("active", {
        header: "Status",
        cell: (info) => <StatusBadge status={info.getValue()} />,
      }),
      helper.accessor("lastLoginAt", {
        header: "Last sign-in",
        cell: (info) => (
          <span className="whitespace-nowrap text-xs text-muted">
            {formatDateTime(info.getValue())}
          </span>
        ),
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
                type="button"
                aria-label="Edit"
                onClick={() => {
                  setEditing(row.original);
                  setDialogOpen(true);
                }}
              >
                <Pencil className="size-4" aria-hidden />
              </Button>
            ) : null}
            {canDelete && row.original.id !== currentUserId ? (
              <Button
                variant="ghost"
                size="icon"
                type="button"
                aria-label="Delete"
                onClick={() => setRemoving(row.original)}
              >
                <Trash2 className="size-4 text-accent" aria-hidden />
              </Button>
            ) : null}
          </div>
        ),
      }),
    ]);
  }, [canUpdate, canDelete, currentUserId, roles]);

  return (
    <>
      <DataTable
        filters={
          <FilterChips
            label="Filter by state"
            value={state}
            onChange={(next) => {
              setState(next);
              setPageNo(1);
            }}
            options={[
              { value: "", label: "All" },
              { value: "active", label: "Active" },
              { value: "disabled", label: "Disabled" },
            ]}
          />
        }
        toolbarActions={
          canCreate ? (
            <Button
              type="button"
              size="sm"
              onClick={() => {
                setEditing(null);
                setDialogOpen(true);
              }}
            >
              <Plus className="size-4" aria-hidden />
              Add staff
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
        sortableFields={["username", "name", "lastLoginAt"]}
        sort={sort}
        onSortChange={(next) => {
          setSort(next);
          setPageNo(1);
        }}
        search={search}
        onSearchChange={(value) => {
          setSearch(value);
          setPageNo(1);
        }}
        searchPlaceholder="Search by name..."
        loading={loading}
        error={error}
        onRetry={() => void load()}
        emptyTitle="No staff"
        emptyDescription={
          canCreate
            ? "Use “Add staff” to register someone who can sign in to the system."
            : "No staff have been registered yet."
        }
        getRowId={(row) => row.id}
      />

      <UserDialog
        open={dialogOpen}
        user={editing}
        roles={roles}
        onClose={() => setDialogOpen(false)}
        onSaved={() => {
          setDialogOpen(false);
          void load();
        }}
      />

      <ConfirmDialog
        open={Boolean(removing)}
        onClose={() => setRemoving(null)}
        onConfirm={handleDelete}
        title="Delete staff member"
        description={`Delete the staff member “${removing?.name}”? They will no longer be able to sign in.`}
      />
    </>
  );
}
