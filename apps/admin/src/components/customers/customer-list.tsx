"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Users } from "lucide-react";

import { customerColumns } from "@/components/customers/customer-columns";
import { DataTable } from "@/components/data-table";
import { Select } from "@/components/ui/select";
import type { Sort } from "@/lib/types";
import {
  CUSTOMER_SEARCH_FIELDS,
  type Customer,
  type CustomerSearchField,
} from "@/app/(dashboard)/customers/_lib/customer";
import {
  CUSTOMER_SORTABLE_FIELDS,
  customerQueryToSearch,
  customerSearchPlaceholder,
  hasCustomerFilters,
  type CustomerQuery,
  type CustomerStatusFilter,
} from "@/app/(dashboard)/customers/_lib/customer-query";

/** Хэрэглэгчийн жагсаалт. Өгөгдлийг server component ачаална. */
export function CustomerList({
  query,
  rows,
  count,
  error,
}: {
  query: CustomerQuery;
  rows: Customer[];
  count: number;
  error: string | null;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const filtered = hasCustomerFilters(query);

  function apply(next: Partial<CustomerQuery>) {
    const merged: CustomerQuery = { ...query, ...next };
    startTransition(() => {
      router.replace(`/customers${customerQueryToSearch(merged)}`, {
        scroll: false,
      });
    });
  }

  return (
    <DataTable<Customer>
      toolbarActions={
        <>
          <label className="flex items-center gap-1.5 text-xs text-muted">
            <span className="hidden sm:inline">Талбар</span>
            <Select
              id="customer-search-field"
              aria-label="Хайх талбар"
              className="h-8 w-32 text-xs"
              value={query.searchField}
              disabled={pending}
              onChange={(event) =>
                apply({
                  searchField: event.target.value as CustomerSearchField,
                  pageNo: 1,
                })
              }
            >
              {CUSTOMER_SEARCH_FIELDS.map((field) => (
                <option key={field.value} value={field.value}>
                  {field.label}
                </option>
              ))}
            </Select>
          </label>
          <label className="flex items-center gap-1.5 text-xs text-muted">
            <span className="hidden sm:inline">Төлөв</span>
            <Select
              id="customer-status"
              aria-label="Төлөвөөр шүүх"
              className="h-8 w-32 text-xs"
              value={query.status}
              disabled={pending}
              onChange={(event) =>
                apply({
                  status: event.target.value as CustomerStatusFilter,
                  pageNo: 1,
                })
              }
            >
              <option value="all">Бүгд</option>
              <option value="active">Идэвхтэй</option>
              <option value="disabled">Хаагдсан</option>
            </Select>
          </label>
        </>
      }
      columns={customerColumns}
      rows={rows}
      count={count}
      pageNo={query.pageNo}
      pageSize={query.pageSize}
      onPageChange={(pageNo) => apply({ pageNo })}
      onPageSizeChange={(pageSize) => apply({ pageSize, pageNo: 1 })}
      sortableFields={CUSTOMER_SORTABLE_FIELDS}
      sort={query.sort}
      onSortChange={(sort: Sort) => apply({ sort, pageNo: 1 })}
      search={query.search}
      onSearchChange={(value) => apply({ search: value.trim(), pageNo: 1 })}
      searchPlaceholder={customerSearchPlaceholder(query.searchField)}
      numericFields={["addressCount"]}
      loading={pending}
      error={error}
      onRetry={() => startTransition(() => router.refresh())}
      emptyTitle={filtered ? "Хайлтад тохирох хэрэглэгч алга" : "Хэрэглэгч алга"}
      emptyDescription={
        filtered
          ? "Хайлтын талбар, утгаа өөрчилж үзнэ үү."
          : "Дэлгүүрт хэрэглэгч бүртгүүлэхэд энд харагдана."
      }
      emptyIcon={Users}
      getRowId={(row) => row.id}
      onRowClick={(row) => router.push(`/customers/${row.id}`)}
    />
  );
}
