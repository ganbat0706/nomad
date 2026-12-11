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
    : "Таньд хяналтын самбар харах эрх олгогдоогүй байна.";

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
        title={`Сайн байна уу, ${session.user.name}`}
        description="Өнөөдрийн болон энэ сарын борлуулалт, захиалгын товч байдал."
      />

      {error ? <DashboardAlert message={error} /> : null}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Өнөөдрийн захиалга"
          value={formatNumber(data.today.orderCount)}
          hint="Цуцлагдсанаас бусад"
          icon={ShoppingCart}
        />
        <StatCard
          label="Өнөөдрийн орлого"
          value={formatPrice(data.today.totalAmount)}
          hint="Өнөөдөр ирсэн захиалгын дүн"
          icon={Wallet}
        />
        <StatCard
          label="Энэ сарын захиалга"
          value={formatNumber(data.month.orderCount)}
          hint="Сарын эхнээс өнөөдрийг хүртэл"
          icon={CalendarDays}
        />
        <StatCard
          label="Энэ сарын орлого"
          value={formatPrice(data.month.totalAmount)}
          hint="Сарын нийлбэр дүн"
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
