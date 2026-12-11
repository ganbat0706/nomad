import {
  createColumnHelper,
  tableFeatures,
  type ColumnDef,
  type RowData,
} from "@tanstack/react-table";

/**
 * Хүснэгтийн багана, шүүлт, эрэмбэлэлт, хуудаслалтыг backend хийдэг тул
 * core-оос өөр feature асаахгүй. Энэ объект модулийн түвшинд тогтмол байх
 * ёстой — эс бөгөөс render бүрт мөрийн модель дахин тооцогдоно.
 */
export const adminTableFeatures = tableFeatures({});

export type AdminTableFeatures = typeof adminTableFeatures;

/** Хуудаснууд багана тодорхойлохдоо энэ төрлийг ашиглана. */
export type AdminColumnDef<TData extends RowData> = ColumnDef<
  AdminTableFeatures,
  TData
>;

/** `columnHelper.accessor(...)` маягийн төрөлтэй багана бичих туслах. */
export function adminColumnHelper<TData extends RowData>() {
  return createColumnHelper<AdminTableFeatures, TData>();
}
