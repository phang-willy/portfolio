import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import {
  homeLocaleRedirectPath,
  parseLocaleCookieHeader,
} from "@/features/i18n/lib/locale-cookie";
import { cvLocaleFromPath, cvRewritePath } from "@/lib/cv-path";
import { requestWantsSitemapHtml } from "@/lib/sitemap-html-request";

function applySecurityHeaders(res: NextResponse, request: NextRequest) {
  res.headers.set("X-Content-Type-Options", "nosniff");
  res.headers.set("X-Frame-Options", "SAMEORIGIN");
  res.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  res.headers.set(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=()",
  );
  res.headers.set("X-DNS-Prefetch-Control", "on");

  if (request.nextUrl.protocol === "https:") {
    res.headers.set(
      "Strict-Transport-Security",
      "max-age=31536000; includeSubDomains",
    );
  }
}

export function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const cvLocale = cvLocaleFromPath(pathname);
  if (cvLocale) {
    const res = NextResponse.rewrite(
      new URL(cvRewritePath(cvLocale), request.url),
    );
    applySecurityHeaders(res, request);
    return res;
  }

  if (
    pathname === "/sitemap.xml" &&
    requestWantsSitemapHtml(
      request.headers.get("accept"),
      request.headers.get("user-agent"),
    )
  ) {
    const res = NextResponse.rewrite(new URL("/sitemap-view", request.url));
    applySecurityHeaders(res, request);
    return res;
  }

  const localeTarget = homeLocaleRedirectPath(
    pathname,
    parseLocaleCookieHeader(request.headers.get("cookie") ?? ""),
    request.nextUrl.search,
  );
  const res = localeTarget
    ? NextResponse.redirect(new URL(localeTarget, request.url))
    : NextResponse.next();
  applySecurityHeaders(res, request);
  return res;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|_next/webpack-hmr|favicon.ico|logo.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|woff2?)$).*)",
  ],
};
