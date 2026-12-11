"use client";

import { useCallback, useEffect, useState } from "react";
import { Pencil, Plus, SlidersHorizontal } from "lucide-react";

import {
  settingKindLabel,
  settingValueKind,
  settingValuePreview,
  type Setting,
} from "@/app/(dashboard)/settings/_lib/settings";
import { TableError } from "@/components/data-table-states";
import { SettingDialog } from "@/components/settings/setting-dialog";
import { EmptyState } from "@/components/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { apiList, errorMessage } from "@/lib/api";
import { formatDateTime } from "@/lib/format";
import { hasPermission } from "@/lib/permissions";

/**
 * General settings. `value` нь jsonb тул энгийн утгыг (текст, тоо,
 * тийм/үгүй) шууд, нийлмэлийг JSON талбараар засна.
 */
export function GeneralSettings({ permissions }: { permissions: string[] }) {
  const canUpdate = hasPermission(permissions, "setting.update");

  const [rows, setRows] = useState<Setting[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<Setting | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // pageSize 0 = бүх мөр. Setting цөөн тул хуудаслахгүй.
      const result = await apiList<Setting>("setting", {
        pageNo: 1,
        pageSize: 0,
        sort: { fieldName: "key", sortType: "asc" },
      });
      setRows(result.rows);
    } catch (caught) {
      setError(errorMessage(caught));
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <>
      {/* Хөвж буй карт биш — бусад жагсаалттай адил ажлын талбайн ирмэгт
          наалдаж, удирдлагын зурвас ivory, өгөгдөл цагаан байна. */}
      <section className="-mx-4 -mb-4 flex min-h-0 flex-1 flex-col border-t border-line bg-surface sm:-mx-6">
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-line bg-canvas px-4 py-2.5 sm:px-6">
          <p className="text-xs text-muted">
            Each key holds one store setting.
          </p>
          {canUpdate ? (
            <Button
              type="button"
              size="sm"
              onClick={() => {
                setEditing(null);
                setDialogOpen(true);
              }}
            >
              <Plus className="size-4" aria-hidden />
              Add setting
            </Button>
          ) : null}
        </div>

        <div className="min-h-0 flex-1 divide-y divide-line-soft overflow-auto">
        {loading ? (
          <SettingSkeleton />
        ) : error ? (
          <TableError message={error} onRetry={() => void load()} />
        ) : rows.length === 0 ? (
          <EmptyState
            icon={SlidersHorizontal}
            title="No settings"
            description={
              canUpdate
                ? "Use “Add setting” to create your first settings, such as the store name and contact phone."
                : "No settings have been created yet."
            }
          />
        ) : (
          rows.map((setting) => (
            <SettingRow
              key={setting.id}
              setting={setting}
              canUpdate={canUpdate}
              onEdit={() => {
                setEditing(setting);
                setDialogOpen(true);
              }}
            />
          ))
        )}
        </div>
      </section>

      <SettingDialog
        open={dialogOpen}
        setting={editing}
        onClose={() => setDialogOpen(false)}
        onSaved={() => {
          setDialogOpen(false);
          void load();
        }}
      />
    </>
  );
}

function SettingRow({
  setting,
  canUpdate,
  onEdit,
}: {
  setting: Setting;
  canUpdate: boolean;
  onEdit: () => void;
}) {
  const kind = settingValueKind(setting.value);
  return (
    <div className="flex flex-col gap-2 px-4 py-4 sm:flex-row sm:items-start sm:justify-between sm:px-6">
      <div className="min-w-0 space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-xs text-ink">{setting.key}</span>
          <Badge tone="neutral">{settingKindLabel(kind)}</Badge>
        </div>
        {setting.description ? (
          <p className="text-xs text-muted">{setting.description}</p>
        ) : null}
        <p className="break-all text-sm text-ink">
          {kind === "json" ? (
            <code className="block whitespace-pre-wrap rounded bg-canvas p-2 text-xs">
              {settingValuePreview(setting.value)}
            </code>
          ) : (
            settingValuePreview(setting.value)
          )}
        </p>
        <p className="text-[11px] text-muted">
          Updated: {formatDateTime(setting.updatedAt)}
        </p>
      </div>
      {canUpdate ? (
        <Button variant="secondary" size="sm" type="button" onClick={onEdit}>
          <Pencil className="size-3.5" aria-hidden />
          Edit
        </Button>
      ) : null}
    </div>
  );
}

function SettingSkeleton() {
  return (
    <>
      {Array.from({ length: 4 }).map((_, index) => (
        <div key={index} className="space-y-2 px-4 py-4 sm:px-6">
          <span className="block h-3 w-40 rounded-full shimmer" />
          <span className="block h-3 w-64 rounded-full shimmer" />
        </div>
      ))}
    </>
  );
}
