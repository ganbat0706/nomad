import type { Filter, Sort, SortType } from "@/lib/types";

import { CUSTOMER_SEARCH_FIELDS, type CustomerSearchField } from "./customer";

/** Хэрэглэгчийн жагсаалтын шүүлт — URL-д хадгалагдана. */
export type CustomerStatusFilter = "all" | "active" | "disabled";

export type CustomerQuery = {
  search: string;
  searchField: CustomerSearchField;
  status: CustomerStatusFilter;
  pageNo: number;
  pageSize: number;
  sort: Sort;
};

export type SearchParamsInput = Record<string, string | string[] | undefined>;

const DEFAULT_PAGE_SIZE = 20;
const SORTABLE_FIELDS = ["name", "email", "createdAt"];

export function parseCustomerQuery(params: SearchParamsInput): CustomerQuery {
  return {
    search: single(params.q).trim(),
    searchField: parseField(single(params.field)),
    status: parseStatus(single(params.status)),
    pageNo: parsePositive(single(params.page), 1),
    pageSize: parsePositive(single(params.size), DEFAULT_PAGE_SIZE),
    sort: parseSort(single(params.sort), single(params.dir)),
  };
}

export function customerQueryToSearch(query: CustomerQuery): string {
  const params = new URLSearchParams();
  if (query.search) {
    params.set("q", query.search);
    if (query.searchField !== "email") params.set("field", query.searchField);
  } else if (query.searchField !== "email") {
    params.set("field", query.searchField);
  }
  if (query.status !== "all") params.set("status", query.status);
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

/**
 * Backend нэг хүсэлтэд нэг талбараар шүүдэг (filter-үүд AND-аар нийлнэ) тул
 * хайх талбарыг хэрэглэгч сонгоно.
 */
export function customerFilter(query: CustomerQuery): Filter[] {
  const filter: Filter[] = [];
  if (query.search) {
    filter.push({
      fieldName: query.searchField,
      operation: "like",
      value: query.search,
    });
  }
  if (query.status !== "all") {
    filter.push({
      fieldName: "isDisabled",
      operation: "=",
      value: query.status === "disabled" ? "true" : "false",
    });
  }
  return filter;
}

export function hasCustomerFilters(query: CustomerQuery): boolean {
  return Boolean(query.search) || query.status !== "all";
}

export function customerSearchPlaceholder(field: CustomerSearchField): string {
  if (field === "name") return "Search by name...";
  if (field === "phone") return "Search by phone...";
  return "Search by email...";
}

function single(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

function parseField(value: string): CustomerSearchField {
  const match = CUSTOMER_SEARCH_FIELDS.find((item) => item.value === value);
  return match ? match.value : "email";
}

function parseStatus(value: string): CustomerStatusFilter {
  return value === "active" || value === "disabled" ? value : "all";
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

export { SORTABLE_FIELDS as CUSTOMER_SORTABLE_FIELDS };
