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
 * Нэвтрэлт. Passwordийг backend рүү энэ сервер дамжуулж, буцаж ирсэн токеныг
 * httpOnly cookie-д хадгална — браузерын JS токенд хүрэхгүй (XSS хамгаалалт).
 */
export async function POST(request: Request): Promise<NextResponse<ApiResponse<unknown>>> {
  const parsed = loginSchema.safeParse(await readBody(request));
  if (!parsed.success) {
    return json(false, "Enter both your username and password.");
  }

  try {
    const response = await apiFetch<AuthResult>("/core/auth/login", {
      method: "POST",
      body: parsed.data,
      baseUrl: API_BASE_URL,
    });

    if (!response.data?.token) {
      return json(false, "The server did not return a token.");
    }

    const session = await saveSession(response.data);
    return json(true, response.responseMsg || "Signed in", {
      user: session.user,
      permissions: session.permissions,
    });
  } catch (error) {
    const message =
      error instanceof ApiError
        ? error.responseMsg
        : "Could not reach the server. Check your connection.";
    return json(false, message);
  }
}

/** Гарах — cookie-г цэвэрлэнэ. */
export async function DELETE(): Promise<NextResponse<ApiResponse<unknown>>> {
  await clearSession();
  return json(true, "Signed out");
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
