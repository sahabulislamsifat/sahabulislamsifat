import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { requireOwnerSession } from "@/lib/auth";
import {
  adminMutationErrorResponse,
  readValidatedJson,
} from "@/lib/admin-mutations";
import { db } from "@/lib/db";
import {
  TOTP_COOKIE_NAME,
  buildOtpAuthUri,
  decryptTotpSecret,
  encryptTotpSecret,
  generateTotpSecret,
  parseEncryptionKey,
  signTotpSessionCookie,
  verifyTotpCode,
} from "@/lib/totp";
import { totpManageActionSchema } from "@/lib/validations";

function isTotpEncryptionKeyConfigured(): boolean {
  try {
    parseEncryptionKey(process.env.TOTP_ENCRYPTION_KEY);
    return true;
  } catch {
    return false;
  }
}

function getSetupHmacKey(): string {
  const secret = process.env.AUTH_SECRET?.trim();
  if (!secret) {
    throw new Error("AUTH_SECRET is not configured.");
  }
  return secret;
}

function signPendingTotpSetup(
  email: string,
  secret: string,
  sessionNonce: string
): string {
  return crypto
    .createHmac("sha256", getSetupHmacKey())
    .update(`totp-setup:${email.toLowerCase()}:${sessionNonce}:${secret}`)
    .digest("base64url");
}

function verifyPendingTotpSetup(
  token: string,
  email: string,
  secret: string,
  sessionNonce: string
): boolean {
  const expected = signPendingTotpSetup(email, secret, sessionNonce);
  const a = Buffer.from(token, "utf8");
  const b = Buffer.from(expected, "utf8");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

/** Never exposes totpSecret (raw or encrypted) in GET responses. */
export async function GET() {
  try {
    const ownerSession = await requireOwnerSession();

    const owner = await db.ownerAuth.findUnique({
      where: { email: ownerSession.email },
      select: { email: true, totpEnabled: true, updatedAt: true },
    });

    if (!owner) {
      return NextResponse.json(
        { error: "Owner account record not found." },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        email: owner.email,
        totpEnabled: owner.totpEnabled,
        keyConfigured: isTotpEncryptionKeyConfigured(),
        updatedAt: owner.updatedAt.toISOString(),
      },
      { status: 200 }
    );
  } catch (error) {
    return adminMutationErrorResponse(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const ownerSession = await requireOwnerSession();

    const parsedBody = await readValidatedJson(request, totpManageActionSchema);
    if (!parsedBody.ok) {
      return parsedBody.response;
    }

    const owner = await db.ownerAuth.findUnique({
      where: { email: ownerSession.email },
      select: { email: true, totpEnabled: true, totpSecret: true },
    });

    if (!owner) {
      return NextResponse.json(
        { error: "Owner account record not found." },
        { status: 404 }
      );
    }

    if (parsedBody.data.action === "setup") {
      if (owner.totpEnabled) {
        return NextResponse.json(
          { error: "TOTP 2FA is already enabled on this account." },
          { status: 409 }
        );
      }

      if (!isTotpEncryptionKeyConfigured()) {
        return NextResponse.json(
          { error: "TOTP_ENCRYPTION_KEY is not configured on the server." },
          { status: 503 }
        );
      }

      const setupSecret = generateTotpSecret();
      const otpAuthUri = buildOtpAuthUri(owner.email, setupSecret);
      const setupToken = signPendingTotpSetup(
        owner.email,
        setupSecret,
        ownerSession.sessionNonce
      );

      return NextResponse.json(
        { setupSecret, otpAuthUri, setupToken },
        { status: 200 }
      );
    }

    if (parsedBody.data.action === "enable") {
      if (owner.totpEnabled) {
        return NextResponse.json(
          { error: "TOTP 2FA is already enabled on this account." },
          { status: 409 }
        );
      }

      if (!isTotpEncryptionKeyConfigured()) {
        return NextResponse.json(
          { error: "TOTP_ENCRYPTION_KEY is not configured on the server." },
          { status: 503 }
        );
      }

      const { secret, setupToken, code } = parsedBody.data;
      if (
        !verifyPendingTotpSetup(
          setupToken,
          owner.email,
          secret,
          ownerSession.sessionNonce
        )
      ) {
        return NextResponse.json(
          { error: "Invalid or expired TOTP setup token." },
          { status: 400 }
        );
      }

      if (!verifyTotpCode(secret, code)) {
        return NextResponse.json(
          { error: "Invalid 6-digit verification code." },
          { status: 400 }
        );
      }

      const encrypted = encryptTotpSecret(secret);
      await db.$transaction(async (tx) => {
        await tx.ownerAuth.update({
          where: { email: owner.email },
          data: {
            totpEnabled: true,
            totpSecret: encrypted,
          },
        });

        await tx.activityLog.create({
          data: {
            action: "ENABLE_TOTP",
            target: "Owner Security",
            summary: "Enabled AES-256-GCM encrypted TOTP 2FA on owner account.",
          },
        });
      });

      const signedCookie = signTotpSessionCookie(
        owner.email,
        ownerSession.sessionNonce
      );
      const response = NextResponse.json({ totpEnabled: true }, { status: 200 });
      response.cookies.set(TOTP_COOKIE_NAME, signedCookie, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 60 * 60 * 12,
      });

      return response;
    }

    // action === "disable"
    if (!owner.totpEnabled || !owner.totpSecret) {
      return NextResponse.json(
        { error: "TOTP 2FA is not currently enabled." },
        { status: 400 }
      );
    }

    const decryptedSecret = decryptTotpSecret(owner.totpSecret);
    if (!verifyTotpCode(decryptedSecret, parsedBody.data.code)) {
      return NextResponse.json(
        { error: "Current 6-digit authenticator code did not match." },
        { status: 403 }
      );
    }

    await db.$transaction(async (tx) => {
      await tx.ownerAuth.update({
        where: { email: owner.email },
        data: {
          totpEnabled: false,
          totpSecret: null,
        },
      });

      await tx.activityLog.create({
        data: {
          action: "DISABLE_TOTP",
          target: "Owner Security",
          summary: "Disabled TOTP 2FA on owner account.",
        },
      });
    });

    const response = NextResponse.json({ totpEnabled: false }, { status: 200 });
    response.cookies.set(TOTP_COOKIE_NAME, "", {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 0,
    });
    return response;
  } catch (error) {
    return adminMutationErrorResponse(error);
  }
}
