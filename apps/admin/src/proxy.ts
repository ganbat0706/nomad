import { NextResponse, type NextRequest } from "next/server";

const TOKEN_COOKIE = "redline_admin_token";

/**
 * Нэвтрээгүй хэрэглэгчийг /login руу, нэвтэрсэн хэрэглэгчийг /login-оос
 * буцаана. Энд зөвхөн cookie байгаа эсэхийг шалгана — токений жинхэнэ
 * баталгаажуулалтыг backend хийдэг.
 */
export default function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const hasToken = Boolean(request.cookies.get(TOKEN_COOKIE)?.value);
  const isLogin = pathname === "/login";

  if (!hasToken && !isLogin) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.search = "";
    url.searchParams.set("next", `${pathname}${search}`);
    return NextResponse.redirect(url);
  }

  if (hasToken && isLogin) {
    const url = request.nextUrl.clone();
    url.pathname = "/";
    url.search = "";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  // Статик файл, нэвтрэлтийн route handler-ийг алгасна.
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)"],
};
