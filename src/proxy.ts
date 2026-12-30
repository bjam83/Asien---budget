import { NextRequest, NextResponse } from "next/server";
import { AUTH_COOKIE, getAppPassword } from "@/lib/travelers";

// Statiske filer (ikoner, manifest m.m.) skal altid kunne hentes uden login —
// browseren/OS'et der henter dem (fx iOS' "Føj til hjemmeskærm") sender ikke
// login-cookien, og skal se den rigtige fil, ikke en omdirigering til /login.
const PUBLIC_FILE = /\.(svg|png|ico|webmanifest|jpg|jpeg|txt|xml)$/;

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (
    pathname.startsWith("/login") ||
    pathname.startsWith("/api/cron/") || // beskyttes af CRON_SECRET i selve ruten
    pathname.startsWith("/api/widget/") || // beskyttes af widget-token i selve ruten
    pathname.startsWith("/_next") ||
    pathname.startsWith("/favicon") ||
    PUBLIC_FILE.test(pathname)
  ) {
    return NextResponse.next();
  }

  const cookie = request.cookies.get(AUTH_COOKIE)?.value;
  if (cookie !== getAppPassword()) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api/health).*)"],
};
