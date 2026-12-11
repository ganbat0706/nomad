import { NextResponse } from "next/server";
import { z } from "zod";

import { ApiError, API_BASE_URL, apiFetch } from "@/lib/api";
import { clearSession, saveSession } from "@/lib/auth";
import type { ApiResponse, AuthResult } from "@/lib/types";

const loginSchema = z.object({
  username: z.string().trim().min(1),
  password: z.string().min(1),
});

/**
 * Нэвтрэлт. Нууц үгийг backend рүү энэ сервер дамжуулж, буцаж ирсэн токеныг
 * httpOnly cookie-д хадгална — браузерын JS токенд хүрэхгүй (XSS хамгаалалт).
 */
export async function POST(request: Request): Promise<NextResponse<ApiResponse<unknown>>> {
  const parsed = loginSchema.safeParse(await readBody(request));
  if (!parsed.success) {
    return json(false, "Хэрэглэгчийн нэр, нууц үгээ бүрэн оруулна уу.");
  }

  try {
    const response = await apiFetch<AuthResult>("/core/auth/login", {
      method: "POST",
      body: parsed.data,
      baseUrl: API_BASE_URL,
    });

    if (!response.data?.token) {
      return json(false, "Серверээс токен ирсэнгүй.");
    }

    const session = await saveSession(response.data);
    return json(true, response.responseMsg || "Амжилттай нэвтэрлээ", {
      user: session.user,
      permissions: session.permissions,
    });
  } catch (error) {
    const message =
      error instanceof ApiError
        ? error.responseMsg
        : "Серверт холбогдож чадсангүй. Сүлжээгээ шалгана уу.";
    return json(false, message);
  }
}

/** Гарах — cookie-г цэвэрлэнэ. */
export async function DELETE(): Promise<NextResponse<ApiResponse<unknown>>> {
  await clearSession();
  return json(true, "Системээс гарлаа");
}

async function readBody(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    return null;
  }
}

function json(
  responseCode: boolean,
  responseMsg: string,
  data: unknown = null,
): NextResponse<ApiResponse<unknown>> {
  // back-core-ийн гэрээг хадгална: алдаа ч HTTP 200-аар буцна.
  return NextResponse.json({ responseCode, responseMsg, data, count: 0 });
}
