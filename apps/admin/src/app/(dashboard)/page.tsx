import { CalendarDays, ShoppingCart, TrendingUp, Wallet } from "lucide-react";

import { DashboardAlert } from "@/components/dashboard/dashboard-alert";
import { LowStockList } from "@/components/dashboard/low-stock-list";
import { RecentOrders } from "@/components/dashboard/recent-orders";
import { StatusBreakdown } from "@/components/dashboard/status-breakdown";
import { TopProducts } from "@/components/dashboard/top-products";
import { EMPTY_DASHBOARD, type DashboardData } from "@/components/dashboard/types";
import { PageHeader } from "@/components/page-header";
import { StatCard } from "@/components/stat-card";
import { ApiError, errorMessage } from "@/lib/api";
import { serverFetch } from "@/lib/api.server";
import { requireSession } from "@/lib/auth";
import { formatNumber, formatPrice } from "@/lib/format";
import { hasPermission } from "@/lib/permissions";

/** Самбар нь нэвтэрсэн хэрэглэгчийн өгөгдлөөс хамаардаг тул кэшлэхгүй. */
export const dynamic = "force-dynamic";

/**
 * Хяналтын самбар. `GET /core/dashboard` (эрх `dashboard.list`) нэг
 * дуудалтаар өнөөдөр/энэ сарын дүн, төлөвийн задаргаа, сүүлийн захиалга,
 * дуусаж буй бараа, эрэлттэй барааг буцаана. Алдаа гарвал самбар унахгүй —
 * мэдэгдэл дээр гарч, блокууд хоосон төлөвөөрөө харагдана.
 */
export default async function DashboardPage() {
  const session = await requireSession();
  const canView = hasPermission(session.permissions, "dashboard.list");

  let data: DashboardData = EMPTY_DASHBOARD;
  let error: string | null = canView
    ? null
    : "You do not have permission to view the dashboard.";

  if (canView) {
    try {
      const response = await serverFetch<DashboardData>("/core/dashboard");
      data = { ...EMPTY_DASHBOARD, ...response.data };
    } catch (caught) {
      // ApiError бол хэрэглэгчид үзүүлнэ; бусад (жишээ нь redirect) дээшээ.
      if (!(caught instanceof ApiError)) throw caught;
      error = errorMessage(caught);
    }
  }

  return (
    <>
      <PageHeader
        title={`Welcome, ${session.user.name}`}
        description="Today\u2019s and this month\u2019s sales and orders at a glance."
      />

      {error ? <DashboardAlert message={error} /> : null}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Orders today"
          value={formatNumber(data.today.orderCount)}
          hint="Excluding cancelled"
          icon={ShoppingCart}
        />
        <StatCard
          label="Revenue today"
          value={formatPrice(data.today.totalAmount)}
          hint="Total of orders placed today"
          icon={Wallet}
        />
        <StatCard
          label="Orders this month"
          value={formatNumber(data.month.orderCount)}
          hint="From the first of the month to today"
          icon={CalendarDays}
        />
        <StatCard
          label="Revenue this month"
          value={formatPrice(data.month.totalAmount)}
          hint="Month-to-date total"
          icon={TrendingUp}
        />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <RecentOrders orders={data.recentOrders} className="lg:col-span-2" />
        <StatusBreakdown items={data.statusCounts} />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <TopProducts items={data.topProducts} />
        <LowStockList items={data.lowStock} />
      </div>
    </>
  );
}
