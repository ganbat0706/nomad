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
 * Ерөнхий тохиргоо. `value` нь jsonb тул энгийн утгыг (текст, тоо,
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
      // pageSize 0 = бүх мөр. Тохиргоо цөөн тул хуудаслахгүй.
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
      <div className="panel divide-y divide-line">
        <div className="flex items-center justify-between gap-2 px-3 py-2.5">
          <p className="text-xs text-muted">
            Түлхүүр бүр дэлгүүрийн нэг тохиргоог хадгална.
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
              Тохиргоо нэмэх
            </Button>
          ) : null}
        </div>

        {loading ? (
          <SettingSkeleton />
        ) : error ? (
          <TableError message={error} onRetry={() => void load()} />
        ) : rows.length === 0 ? (
          <EmptyState
            icon={SlidersHorizontal}
            title="Тохиргоо алга"
            description={
              canUpdate
                ? "“Тохиргоо нэмэх” товчоор дэлгүүрийн нэр, холбоо барих утас зэрэг анхны тохиргоогоо үүсгэнэ үү."
                : "Одоогоор бүртгэгдсэн тохиргоо байхгүй байна."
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
    <div className="flex flex-col gap-2 p-4 sm:flex-row sm:items-start sm:justify-between">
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
          Шинэчилсэн: {formatDateTime(setting.updatedAt)}
        </p>
      </div>
      {canUpdate ? (
        <Button variant="secondary" size="sm" type="button" onClick={onEdit}>
          <Pencil className="size-3.5" aria-hidden />
          Засах
        </Button>
      ) : null}
    </div>
  );
}

function SettingSkeleton() {
  return (
    <>
      {Array.from({ length: 4 }).map((_, index) => (
        <div key={index} className="space-y-2 p-4">
          <span className="block h-3 w-40 rounded-full shimmer" />
          <span className="block h-3 w-64 rounded-full shimmer" />
        </div>
      ))}
    </>
  );
}
