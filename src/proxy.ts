import NextAuth from "next-auth";
import { NextResponse, type NextRequest } from "next/server";
import { authConfig, getOwnerEmail } from "@/lib/auth.config";

const { auth } = NextAuth(authConfig);

function buildProxyRedirectUrl(
  req: NextRequest,
  pathname: string,
  callbackUrl?: string
): URL {
  const forwardedProto =
    req.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() ||
    req.nextUrl.protocol.replace(":", "") ||
    "http";
  const host =
    req.headers.get("x-forwarded-host")?.split(",")[0]?.trim() ||
    req.headers.get("host")?.trim();

  const targetUrl = host
    ? new URL(`${forwardedProto}://${host}${pathname}`)
    : new URL(pathname, req.url);

  if (callbackUrl) {
    targetUrl.searchParams.set("callbackUrl", callbackUrl);
  }
  return targetUrl;
}

function withNoIndexHeader(response: NextResponse): NextResponse {
  response.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
  return response;
}

export const proxy = auth((req) => {
  const { pathname } = req.nextUrl;
  const sessionEmail = req.auth?.user?.email?.trim().toLowerCase();
  const isOwner = Boolean(sessionEmail && sessionEmail === getOwnerEmail());

  if (pathname === "/admin/login" || pathname.startsWith("/admin/login/")) {
    const step = req.nextUrl.searchParams.get("step");
    if (isOwner && step !== "totp") {
      return withNoIndexHeader(
        NextResponse.redirect(buildProxyRedirectUrl(req, "/admin"))
      );
    }
    return withNoIndexHeader(NextResponse.next());
  }

  if (pathname.startsWith("/api/admin")) {
    if (!isOwner) {
      return withNoIndexHeader(
        NextResponse.json(
          { error: "Unauthorized", code: "UNAUTHENTICATED" },
          { status: 401 }
        )
      );
    }
    return withNoIndexHeader(NextResponse.next());
  }

  if (pathname.startsWith("/admin")) {
    if (!isOwner) {
      return withNoIndexHeader(
        NextResponse.redirect(
          buildProxyRedirectUrl(req, "/admin/login", pathname)
        )
      );
    }
    return withNoIndexHeader(NextResponse.next());
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*"],
};
