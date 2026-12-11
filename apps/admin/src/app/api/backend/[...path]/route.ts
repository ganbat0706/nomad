import { NextResponse, type NextRequest } from "next/server";

import { API_BASE_URL } from "@/lib/api";
import { getToken } from "@/lib/auth";

/**
 * Браузерын API хүсэлтийн прокси. Токен httpOnly cookie-д байдаг тул
 * клиент өөрөө `Authorization` толгой тавьж чадахгүй — энд серверт залгана.
 */
async function handler(
  request: NextRequest,
  context: RouteContext<"/api/backend/[...path]">,
): Promise<Response> {
  const token = await getToken();
  if (!token) {
    return NextResponse.json(
      { responseCode: false, responseMsg: "Authentication required.", data: null, count: 0 },
      { status: 401 },
    );
  }

  const { path } = await context.params;
  const search = request.nextUrl.search;
  const url = `${API_BASE_URL}/${path.join("/")}${search}`;

  const headers = new Headers();
  headers.set("Authorization", `Bearer ${token}`);
  headers.set("Accept", "application/json");
  const contentType = request.headers.get("content-type");
  if (contentType) headers.set("Content-Type", contentType);

  const hasBody = request.method !== "GET" && request.method !== "HEAD";

  let response: Response;
  try {
    response = await fetch(url, {
      method: request.method,
      headers,
      body: hasBody ? await request.text() : undefined,
      cache: "no-store",
    });
  } catch {
    return NextResponse.json(
      {
        responseCode: false,
        responseMsg: "Could not reach the server. Check your connection.",
        data: null,
        count: 0,
      },
      { status: 502 },
    );
  }

  const body = await response.text();
  return new NextResponse(body, {
    status: response.status,
    headers: {
      "Content-Type": response.headers.get("content-type") ?? "application/json",
    },
  });
}

export const GET = handler;
export const POST = handler;
export const PUT = handler;
export const PATCH = handler;
export const DELETE = handler;
