import type { ApiResponse, ListRequest, ListResult } from "./types";

/** back-core серверийн хаяг. Браузерт ил гарна — нууц утга энд байхгүй. */
export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:9999";

/**
 * Браузерын хүсэлтүүд энэ прокси замаар дамжина. Прокси нь серверт httpOnly
 * cookie-оос токен авч `Authorization` толгой залгадаг тул токен JS-д гарахгүй.
 */
export const PROXY_BASE_PATH = "/api/backend";

/** Хэрэглэгчид шууд үзүүлэх алдаа — текст нь backend-ийн `responseMsg`. */
export class ApiError extends Error {
  readonly status: number;
  readonly responseMsg: string;

  constructor(responseMsg: string, status = 200) {
    super(responseMsg);
    this.name = "ApiError";
    this.status = status;
    this.responseMsg = responseMsg;
  }

  get isUnauthorized(): boolean {
    return this.status === 401;
  }
}

export type ApiFetchInit = Omit<RequestInit, "body"> & {
  body?: unknown;
  /** Серверийн талаас дуудахад шаардана (cookie-оос уншсан токен). */
  token?: string;
  /** Анхдагчийг дарж бичих — зөвхөн нэвтрэх зэрэг тусгай тохиолдолд. */
  baseUrl?: string;
};

const isServer = () => typeof window === "undefined";

function resolveBaseUrl(explicit?: string): string {
  if (explicit) return explicit;
  return isServer() ? API_BASE_URL : PROXY_BASE_PATH;
}

/**
 * Бүх API дуудалтын цорын ганц хаалга.
 * - Амжилтыг зөвхөн `responseCode`-оор шалгана (HTTP статусаар БИШ).
 * - `responseCode === false` бол `ApiError`-ийг `responseMsg`-тэй шиднэ.
 * - 401 ирвэл (токен хүчингүй) браузер талд нэвтрэх хуудас руу шилжүүлнэ.
 */
export async function apiFetch<T>(
  path: string,
  init: ApiFetchInit = {},
): Promise<ApiResponse<T>> {
  const { body, token, baseUrl, headers, ...rest } = init;
  const url = `${resolveBaseUrl(baseUrl)}${path}`;

  const requestHeaders = new Headers(headers);
  requestHeaders.set("Accept", "application/json");
  if (body !== undefined) {
    requestHeaders.set("Content-Type", "application/json");
  }
  if (token) {
    requestHeaders.set("Authorization", `Bearer ${token}`);
  }

  let response: Response;
  try {
    response = await fetch(url, {
      ...rest,
      method: rest.method ?? (body === undefined ? "GET" : "POST"),
      headers: requestHeaders,
      body: body === undefined ? undefined : JSON.stringify(body),
      cache: "no-store",
    });
  } catch {
    throw new ApiError("Серверт холбогдож чадсангүй. Сүлжээгээ шалгана уу.", 0);
  }

  if (response.status === 401) {
    await handleUnauthorized();
    throw new ApiError("Нэвтрэх хугацаа дууссан байна. Дахин нэвтэрнэ үү.", 401);
  }

  const payload = await readJson(response);
  if (!isApiResponse<T>(payload)) {
    throw new ApiError("Серверээс буруу бүтэцтэй хариу ирлээ.", response.status);
  }
  if (!payload.responseCode) {
    throw new ApiError(
      payload.responseMsg || "Хүсэлт амжилтгүй боллоо.",
      response.status,
    );
  }
  return payload;
}

/** POST /core/<entity>/list — жагсаалтын стандарт хүсэлт. */
export async function apiList<T>(
  entity: string,
  request: Partial<ListRequest> = {},
  init: ApiFetchInit = {},
): Promise<ListResult<T>> {
  const body: ListRequest = {
    filter: request.filter ?? [],
    pageNo: request.pageNo ?? 1,
    pageSize: request.pageSize ?? 20,
    sort: request.sort ?? { fieldName: "createdAt", sortType: "desc" },
    ...(request.preloads ? { preloads: request.preloads } : {}),
  };
  const response = await apiFetch<T[]>(`/core/${entity}/list`, {
    ...init,
    method: "POST",
    body,
  });
  return { rows: response.data ?? [], count: response.count ?? 0 };
}

/** GET /core/<entity>/:id */
export async function apiGet<T>(
  entity: string,
  id: string,
  init: ApiFetchInit = {},
): Promise<T> {
  const response = await apiFetch<T>(`/core/${entity}/${id}`, {
    ...init,
    method: "GET",
  });
  return response.data;
}

/** POST /core/<entity>/ */
export async function apiCreate<T>(
  entity: string,
  body: unknown,
  init: ApiFetchInit = {},
): Promise<ApiResponse<T>> {
  return apiFetch<T>(`/core/${entity}/`, { ...init, method: "POST", body });
}

/** PUT /core/<entity>/:id */
export async function apiUpdate<T>(
  entity: string,
  id: string,
  body: unknown,
  init: ApiFetchInit = {},
): Promise<ApiResponse<T>> {
  return apiFetch<T>(`/core/${entity}/${id}`, { ...init, method: "PUT", body });
}

/** DELETE /core/<entity>/:id */
export async function apiDelete(
  entity: string,
  id: string,
  init: ApiFetchInit = {},
): Promise<ApiResponse<null>> {
  return apiFetch<null>(`/core/${entity}/${id}`, { ...init, method: "DELETE" });
}

/** Алдааг хэрэглэгчид үзүүлэх текст болгоно. */
export function errorMessage(error: unknown): string {
  if (error instanceof ApiError) return error.responseMsg;
  if (error instanceof Error && error.message) return error.message;
  return "Тодорхойгүй алдаа гарлаа.";
}

async function readJson(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    return null;
  }
}

function isApiResponse<T>(value: unknown): value is ApiResponse<T> {
  return (
    typeof value === "object" &&
    value !== null &&
    typeof (value as ApiResponse<T>).responseCode === "boolean"
  );
}

/** Браузерт cookie-г цэвэрлээд нэвтрэх хуудас руу буцаана. */
async function handleUnauthorized(): Promise<void> {
  if (isServer()) return;
  try {
    await fetch("/api/session", { method: "DELETE" });
  } catch {
    // Cookie цэвэрлэх оролдлого бүтэхгүй ч нэвтрэх хуудас руу явах нь чухал.
  }
  const next = encodeURIComponent(window.location.pathname);
  window.location.replace(`/login?reason=expired&next=${next}`);
}
