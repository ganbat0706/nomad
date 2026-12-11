/** Сэтгэгдлийн төлөв — зөвхөн `approved` нь дэлгүүрт харагдана. */
export type ReviewStatus = "pending" | "approved" | "rejected";

export type ReviewProduct = {
  id: string;
  slug: string;
};

export type ReviewCustomer = {
  id: string;
  name: string;
  email: string;
};

/** core_review. `product`, `customer`-ийг backend preload хийж өгнө. */
export type Review = {
  id: string;
  productId: string;
  customerId: string | null;
  orderId: string | null;
  rating: number;
  authorName: string;
  body: string;
  status: ReviewStatus;
  product?: ReviewProduct | null;
  customer?: ReviewCustomer | null;
  createdAt: string;
};

/** Барааны нэр `core_product_translation`-д байдаг тул тусад нь ачаална. */
export type ProductNameRow = {
  id: string;
  slug: string;
  translations?: { locale: string; name: string }[] | null;
};

export const REVIEW_STATUS_FILTERS: { value: "" | ReviewStatus; label: string }[] = [
  { value: "", label: "Бүгд" },
  { value: "pending", label: "Хүлээгдэж буй" },
  { value: "approved", label: "Зөвшөөрсөн" },
  { value: "rejected", label: "Татгалзсан" },
];
