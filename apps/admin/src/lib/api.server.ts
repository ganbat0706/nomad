import { redirect } from "next/navigation";

import {
  ApiError,
  API_BASE_URL,
  apiFetch,
  apiList,
  type ApiFetchInit,
} from "./api";
import { getToken } from "./auth";
import type { ApiResponse, ListRequest, ListResult } from "./types";

/**
 * Server Component / Route Handler-ээс API руу шууд (прокси дамжихгүй) дуудна.
 * Токен хүчингүй бол нэвтрэх хуудас руу шилжүүлнэ.
 */
export async function serverFetch<T>(
  path: string,
  init: ApiFetchInit = {},
): Promise<ApiResponse<T>> {
  const token = await getToken();
  try {
    return await apiFetch<T>(path, {
      ...init,
      token: token ?? undefined,
      baseUrl: API_BASE_URL,
    });
  } catch (error) {
    throwOrRedirect(error);
  }
}

/** Жагсаалтыг сервер талд ачаална. */
export async function serverList<T>(
  entity: string,
  request: Partial<ListRequest> = {},
): Promise<ListResult<T>> {
  const token = await getToken();
  try {
    return await apiList<T>(entity, request, {
      token: token ?? undefined,
      baseUrl: API_BASE_URL,
    });
  } catch (error) {
    throwOrRedirect(error);
  }
}

function throwOrRedirect(error: unknown): never {
  if (error instanceof ApiError && error.isUnauthorized) {
    redirect("/login?reason=expired");
  }
  throw error;
}
