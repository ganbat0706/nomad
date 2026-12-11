/**
 * back-core API-ийн гэрээ. Бүх endpoint HTTP 200 буцаадаг тул амжилтыг
 * зөвхөн `responseCode`-оор шалгана (`src/lib/api.ts`).
 */
export type ApiResponse<T> = {
  responseCode: boolean;
  responseMsg: string;
  data: T;
  count: number;
};

export type FilterOperation =
  | "="
  | "!="
  | "<"
  | ">"
  | "like"
  | "in"
  | "notin"
  | "between";

export type Filter = {
  fieldName: string;
  value: string;
  values?: unknown[];
  operation: FilterOperation;
  fieldType?: string;
};

export type SortType = "asc" | "desc";

export type Sort = {
  fieldName: string;
  sortType: SortType;
};

/** POST /core/<entity>/list-ийн body. pageSize 0 = бүх мөр. */
export type ListRequest = {
  filter: Filter[];
  pageNo: number;
  pageSize: number;
  sort: Sort;
  preloads?: string[];
};

/** apiList-ийн буцаалт — `count` нь шүүлтэд тохирсон нийт мөрийн тоо. */
export type ListResult<T> = {
  rows: T[];
  count: number;
};

/** core_user. Passwordийн hash backend-ээс хэзээ ч ирэхгүй. */
export type AdminUser = {
  id: string;
  username: string;
  name: string;
  initials: string;
  active: boolean;
  lastLoginAt?: string | null;
  roles?: string[];
};

/** POST /core/auth/login → data */
export type AuthResult = {
  token: string;
  expiresAt?: string;
  user: AdminUser;
  permissions?: string[];
};

/** httpOnly cookie-д хадгалагддаг хэсэг — токен нь тусдаа cookie-д байна. */
export type Session = {
  user: AdminUser;
  permissions: string[];
  expiresAt?: string;
};
