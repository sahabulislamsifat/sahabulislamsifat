import { NextRequest, NextResponse } from "next/server";
import { ownerAuthErrorResponse, requireOwnerSession } from "@/lib/auth";
import { db } from "@/lib/db";
import {
  TOTP_COOKIE_NAME,
  decryptTotpSecret,
  signTotpSessionCookie,
  verifyTotpCode,
} from "@/lib/totp";
import { totpCodeSchema } from "@/lib/validations";

const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_ATTEMPTS = 8;
const attemptsByKey = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(key: string): boolean {
  const now = Date.now();
  const entry = attemptsByKey.get(key);
  if (!entry || entry.resetAt <= now) {
    attemptsByKey.set(key, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return true;
  }
  if (entry.count >= RATE_LIMIT_MAX_ATTEMPTS) {
    return false;
  }
  entry.count += 1;
  return true;
}

export async function POST(request: NextRequest) {
  try {
    const ownerSession = await requireOwnerSession({ allowPendingTotp: true });

    if (!checkRateLimit(ownerSession.email)) {
      return NextResponse.json(
        { error: "Too many verification attempts. Wait a minute." },
        { status: 429 }
      );
    }

    let rawBody: unknown;
    try {
      rawBody = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON request body." },
        { status: 400 }
      );
    }

    const parsed = totpCodeSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid 6-digit code." },
        { status: 400 }
      );
    }

    const owner = await db.ownerAuth.findUnique({
      where: { email: ownerSession.email },
      select: { email: true, totpEnabled: true, totpSecret: true },
    });

    if (!owner || !owner.totpEnabled || !owner.totpSecret) {
      return NextResponse.json(
        { error: "TOTP 2FA is not enabled for this account." },
        { status: 400 }
      );
    }

    const secret = decryptTotpSecret(owner.totpSecret);
    if (!verifyTotpCode(secret, parsed.data.code)) {
      return NextResponse.json(
        { error: "Invalid or expired verification code." },
        { status: 403 }
      );
    }

    const signedCookie = signTotpSessionCookie(
      owner.email,
      ownerSession.sessionNonce
    );

    const response = NextResponse.json({ verified: true });
    response.cookies.set(TOTP_COOKIE_NAME, signedCookie, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 12,
    });

    return response;
  } catch (error) {
    return ownerAuthErrorResponse(error);
  }
}
