/**
 * `GET /core/dashboard`-ийн хариуны бүтэц (back-core: CoreDashboard).
 * Зөвхөн самбарт ашиглаж буй талбаруудыг тодорхойлов — захиалгын бүрэн
 * загвар `/orders` хуудасны эзэмшилд байна.
 */
export type DashboardOrderStat = {
  orderCount: number;
  totalAmount: number;
};

export type DashboardStatusCount = {
  status: string;
  count: number;
};

export type DashboardLowStockItem = {
  variantId: string;
  productId: string;
  sku: string;
  available: number;
};

export type DashboardTopProduct = {
  productId: string;
  name: string;
  quantity: number;
  amount: number;
};

/** `recentOrders` нь CoreOrder — самбарт хэрэглэх талбарууд нь эдгээр. */
export type DashboardRecentOrder = {
  id: string;
  orderNumber: string;
  status: string;
  paymentStatus: string;
  grandTotal: number;
  createdAt: string;
  receiverName?: string;
};

export type DashboardData = {
  today: DashboardOrderStat;
  month: DashboardOrderStat;
  statusCounts: DashboardStatusCount[];
  recentOrders: DashboardRecentOrder[];
  lowStock: DashboardLowStockItem[];
  topProducts: DashboardTopProduct[];
};

/** Backend унтарсан эсвэл эрх дутуу үед самбарыг тэглэж харуулна. */
export const EMPTY_DASHBOARD: DashboardData = {
  today: { orderCount: 0, totalAmount: 0 },
  month: { orderCount: 0, totalAmount: 0 },
  statusCounts: [],
  recentOrders: [],
  lowStock: [],
  topProducts: [],
};
