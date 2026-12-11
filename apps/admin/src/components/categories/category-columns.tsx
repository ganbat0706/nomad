"use client";

import { Pencil, Trash } from "lucide-react";

import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import type { AdminColumnDef } from "@/lib/table";

import { categoryName, parentNameOf } from "./category-utils";
import type { Category } from "./types";

/**
 * Ангиллын хүснэгтийн багана. Баганын `id` нь backend-ийн fieldName
 * (camelCase)-тэй таарах ёстой — эс бөгөөс эрэмбэлэх дарцаг буруу талбар
 * руу очно.
 */
export function categoryColumns({
  allCategories,
  canUpdate,
  canDelete,
  onEdit,
  onDelete,
}: {
  allCategories: Category[];
  canUpdate: boolean;
  canDelete: boolean;
  onEdit: (category: Category) => void;
  onDelete: (category: Category) => void;
}): AdminColumnDef<Category>[] {
  return [
    {
      id: "name",
      header: "Нэр",
      cell: ({ row }) => (
        <div className="min-w-0">
          <span className="block truncate font-medium text-ink">
            {categoryName(row.original)}
          </span>
          {row.original.imageUrl ? (
            <span className="block truncate text-xs text-muted">{row.original.imageUrl}</span>
          ) : null}
        </div>
      ),
    },
    {
      id: "slug",
      header: "Slug",
      cell: ({ row }) => (
        <span className="whitespace-nowrap font-mono text-xs text-muted">
          {row.original.slug}
        </span>
      ),
    },
    {
      id: "parent",
      header: "Эцэг ангилал",
      cell: ({ row }) => (
        <span className="text-ink-soft">{parentNameOf(row.original, allCategories)}</span>
      ),
    },
    {
      id: "sortOrder",
      header: "Эрэмбэ",
      cell: ({ row }) => <span className="text-ink">{row.original.sortOrder}</span>,
    },
    {
      id: "isHidden",
      header: "Төлөв",
      // Өнгө нь бүх хуудсанд нэг эх сурвалжаас (StatusBadge) ирнэ.
      cell: ({ row }) => <StatusBadge status={row.original.isHidden ? "hidden" : "visible"} />,
    },
    {
      id: "actions",
      header: "Үйлдэл",
      cell: ({ row }) => (
        <div className="flex items-center justify-end gap-1">
          {canUpdate ? (
            <Button
              variant="ghost"
              size="icon"
              type="button"
              aria-label={`${categoryName(row.original)} ангиллыг засах`}
              onClick={() => onEdit(row.original)}
            >
              <Pencil className="size-4" aria-hidden />
            </Button>
          ) : null}
          {canDelete ? (
            <Button
              variant="ghost"
              size="icon"
              type="button"
              aria-label={`${categoryName(row.original)} ангиллыг устгах`}
              onClick={() => onDelete(row.original)}
              className="text-accent hover:bg-accent-soft hover:text-accent"
            >
              <Trash className="size-4" aria-hidden />
            </Button>
          ) : null}
        </div>
      ),
    },
  ];
}
