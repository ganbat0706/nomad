import type { Filter, Sort, SortType } from "@/lib/types";

import { ORDER_STATUS_LABELS, type OrderStatus } from "./order";

/**
 * Захиалгын жагсаалтын шүүлт URL-д байрлана: хуудас сэргээхэд, хуваалцахад
 * ижил үр дүн гарч, өгөгдлийг server component ачаалах боломжтой болно.
 */
export type OrderQuery = {
  status: OrderStatus | null;
  search: string;
  dateFrom: string;
  dateTo: string;
  pageNo: number;
  pageSize: number;
  sort: Sort;
};

export type SearchParamsInput = Record<string, string | string[] | undefined>;

const DEFAULT_PAGE_SIZE = 20;
const SORTABLE_FIELDS = ["orderNumber", "createdAt", "grandTotal", "status"];
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export function parseOrderQuery(params: SearchParamsInput): OrderQuery {
  return {
    status: parseStatus(single(params.status)),
    search: single(params.q).trim(),
    dateFrom: parseDate(single(params.from)),
    dateTo: parseDate(single(params.to)),
    pageNo: parsePositive(single(params.page), 1),
    pageSize: parsePositive(single(params.size), DEFAULT_PAGE_SIZE),
    sort: parseSort(single(params.sort), single(params.dir)),
  };
}

/** Анхдагч утгыг URL-д бичихгүй — хаяг цэвэрхэн байна. */
export function orderQueryToSearch(query: OrderQuery): string {
  const params = new URLSearchParams();
  if (query.status) params.set("status", query.status);
  if (query.search) params.set("q", query.search);
  if (query.dateFrom) params.set("from", query.dateFrom);
  if (query.dateTo) params.set("to", query.dateTo);
  if (query.pageNo > 1) params.set("page", String(query.pageNo));
  if (query.pageSize !== DEFAULT_PAGE_SIZE) {
    params.set("size", String(query.pageSize));
  }
  if (query.sort.fieldName !== "createdAt" || query.sort.sortType !== "desc") {
    params.set("sort", query.sort.fieldName);
    params.set("dir", query.sort.sortType);
  }
  const search = params.toString();
  return search ? `?${search}` : "";
}

/** ListRequest-ийн filter. fieldName нь camelCase (backend snake_case болгоно). */
export function orderFilter(query: OrderQuery): Filter[] {
  const filter: Filter[] = [];
  if (query.status) {
    filter.push({ fieldName: "status", operation: "=", value: query.status });
  }
  if (query.search) {
    filter.push({
      fieldName: "orderNumber",
      operation: "like",
      value: query.search,
    });
  }
  if (query.dateFrom) {
    filter.push({
      fieldName: "createdAt",
      operation: ">",
      value: `${query.dateFrom} 00:00:00`,
    });
  }
  if (query.dateTo) {
    filter.push({
      fieldName: "createdAt",
      operation: "<",
      value: `${query.dateTo} 23:59:59`,
    });
  }
  return filter;
}

export function hasOrderFilters(query: OrderQuery): boolean {
  return Boolean(
    query.status || query.search || query.dateFrom || query.dateTo,
  );
}

export function orderEmptyTitle(query: OrderQuery): string {
  if (!hasOrderFilters(query)) return "Захиалга алга";
  if (query.status && !query.search && !query.dateFrom && !query.dateTo) {
    return `"${ORDER_STATUS_LABELS[query.status]}" төлөвтэй захиалга алга`;
  }
  return "Шүүлтэд тохирох захиалга олдсонгүй";
}

export function orderEmptyDescription(query: OrderQuery): string {
  return hasOrderFilters(query)
    ? "Төлөв, хугацаа, хайлтын утгаа өөрчилж үзнэ үү."
    : "Дэлгүүрт захиалга өгөгдөхөд энд харагдана.";
}

function single(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

function parseStatus(value: string): OrderStatus | null {
  return value in ORDER_STATUS_LABELS ? (value as OrderStatus) : null;
}

function parseDate(value: string): string {
  return DATE_PATTERN.test(value) ? value : "";
}

function parsePositive(value: string, fallback: number): number {
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

function parseSort(fieldName: string, dir: string): Sort {
  const field = SORTABLE_FIELDS.includes(fieldName) ? fieldName : "createdAt";
  const sortType: SortType = dir === "asc" ? "asc" : "desc";
  return { fieldName: field, sortType };
}

export { SORTABLE_FIELDS as ORDER_SORTABLE_FIELDS };
