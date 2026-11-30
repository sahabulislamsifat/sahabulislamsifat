import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import { authConfig, getOwnerEmail } from "@/lib/auth.config";

const { auth } = NextAuth(authConfig);

export const proxy = auth((req) => {
  const { pathname } = req.nextUrl;
  const sessionEmail = req.auth?.user?.email?.trim().toLowerCase();
  const isOwner = Boolean(sessionEmail && sessionEmail === getOwnerEmail());

  if (pathname === "/admin/login" || pathname.startsWith("/admin/login/")) {
    const step = req.nextUrl.searchParams.get("step");
    if (isOwner && step !== "totp") {
      return NextResponse.redirect(new URL("/admin", req.url));
    }
    return NextResponse.next();
  }

  if (pathname.startsWith("/api/admin")) {
    if (!isOwner) {
      return NextResponse.json(
        { error: "Unauthorized", code: "UNAUTHENTICATED" },
        { status: 401 }
      );
    }
    return NextResponse.next();
  }

  if (pathname.startsWith("/admin")) {
    if (!isOwner) {
      const loginUrl = new URL("/admin/login", req.url);
      loginUrl.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*"],
};
