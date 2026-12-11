import { PermissionDenied } from "@/components/permission-denied";
import { CustomerList } from "@/components/customers/customer-list";
import { PageHeader } from "@/components/page-header";
import { errorMessage } from "@/lib/api";
import { serverList } from "@/lib/api.server";
import { requireSession } from "@/lib/auth";
import { hasPermission } from "@/lib/permissions";
import type { Customer } from "@/app/(dashboard)/customers/_lib/customer";
import {
  customerFilter,
  parseCustomerQuery,
  type SearchParamsInput,
} from "@/app/(dashboard)/customers/_lib/customer-query";

export const metadata = {
  title: "Customers · REDLINE Admin",
};

/** Хэрэглэгчийн жагсаалт. Эрх: `customer.list`. */
export default async function CustomersPage({
  searchParams,
}: {
  searchParams: Promise<SearchParamsInput>;
}) {
  const session = await requireSession();

  if (!hasPermission(session.permissions, "customer.list")) {
    return (
      <PermissionDenied
        title="Customers"
        description="You do not have permission to view customers. Contact your system administrator."
      />
    );
  }

  const query = parseCustomerQuery(await searchParams);

  let rows: Customer[] = [];
  let count = 0;
  let error: string | null = null;
  try {
    const result = await serverList<Customer>("customer", {
      filter: customerFilter(query),
      pageNo: query.pageNo,
      pageSize: query.pageSize,
      sort: query.sort,
      preloads: ["Addresses"],
    });
    rows = result.rows;
    count = result.count;
  } catch (cause) {
    error = errorMessage(cause);
  }

  return (
    <>
      <PageHeader
        title="Customers"
        description="Shoppers registered in the store. Accounts are never deleted, only disabled."
      />
      <CustomerList query={query} rows={rows} count={count} error={error} />
    </>
  );
}
