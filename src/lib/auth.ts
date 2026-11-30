import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import NextAuth from "next-auth";
import { authConfig, getOwnerEmail, isAuthConfigured } from "@/lib/auth.config";
import { db, isDatabaseConfigured } from "@/lib/db";
import { TOTP_COOKIE_NAME, verifyTotpSessionCookie } from "@/lib/totp";

export class OwnerAuthError extends Error {
  readonly status: 401 | 403;
  readonly code: "UNAUTHENTICATED" | "FORBIDDEN" | "TOTP_REQUIRED";

  constructor(
    message: string,
    status: 401 | 403,
    code: "UNAUTHENTICATED" | "FORBIDDEN" | "TOTP_REQUIRED"
  ) {
    super(message);
    this.name = "OwnerAuthError";
    this.status = status;
    this.code = code;
  }
}

export function ownerAuthErrorResponse(error: unknown): NextResponse {
  if (error instanceof OwnerAuthError) {
    return NextResponse.json(
      { error: error.message, code: error.code },
      { status: error.status }
    );
  }
  return NextResponse.json(
    { error: "Authentication check failed.", code: "AUTH_ERROR" },
    { status: 500 }
  );
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  callbacks: {
    ...authConfig.callbacks,
    async signIn({ account, profile }) {
      if (account?.provider !== "google") {
        return false;
      }

      const email = profile?.email?.trim().toLowerCase();
      const emailVerified = Boolean(
        (profile as { email_verified?: boolean } | undefined)?.email_verified
      );
      if (!email || !emailVerified || email !== getOwnerEmail()) {
        return false;
      }

      if (!isDatabaseConfigured()) {
        return false;
      }

      try {
        const owner = await db.ownerAuth.findUnique({
          where: { email },
          select: { email: true },
        });
        return Boolean(owner && owner.email.toLowerCase() === email);
      } catch {
        return false;
      }
    },
  },
});

export interface VerifiedOwnerSession {
  email: string;
  sessionNonce: string;
  totpEnabled: boolean;
  totpVerified: boolean;
}

/**
 * Independent server-side authorization guard for all /api/admin/* route handlers
 * and admin Server Actions. Never relies solely on proxy.ts.
 */
export async function requireOwnerSession(options?: {
  allowPendingTotp?: boolean;
}): Promise<VerifiedOwnerSession> {
  if (!isAuthConfigured()) {
    throw new OwnerAuthError(
      "Authentication is not configured on this server.",
      401,
      "UNAUTHENTICATED"
    );
  }

  const session = await auth();
  const email = session?.user?.email?.trim().toLowerCase();
  const sessionNonce = session?.sessionNonce;

  if (!email || !sessionNonce) {
    throw new OwnerAuthError(
      "Authentication required.",
      401,
      "UNAUTHENTICATED"
    );
  }

  if (email !== getOwnerEmail()) {
    throw new OwnerAuthError(
      "Forbidden: owner account required.",
      403,
      "FORBIDDEN"
    );
  }

  if (!isDatabaseConfigured()) {
    throw new OwnerAuthError(
      "Database is not configured.",
      403,
      "FORBIDDEN"
    );
  }

  const owner = await db.ownerAuth.findUnique({
    where: { email },
    select: { email: true, totpEnabled: true },
  });

  if (!owner) {
    throw new OwnerAuthError(
      "Forbidden: owner account is not provisioned.",
      403,
      "FORBIDDEN"
    );
  }

  let totpVerified = true;
  if (owner.totpEnabled) {
    const cookieStore = await cookies();
    const totpCookie = cookieStore.get(TOTP_COOKIE_NAME)?.value;
    totpVerified = verifyTotpSessionCookie(totpCookie, owner.email, sessionNonce);

    if (!totpVerified && !options?.allowPendingTotp) {
      throw new OwnerAuthError(
        "TOTP 2FA verification required.",
        403,
        "TOTP_REQUIRED"
      );
    }
  }

  return {
    email: owner.email,
    sessionNonce,
    totpEnabled: owner.totpEnabled,
    totpVerified,
  };
}

export type AdminPageSessionState =
  | { status: "unauthenticated" }
  | { status: "forbidden" }
  | { status: "totp_required"; email: string }
  | { status: "authenticated"; email: string; totpEnabled: boolean };

export async function getAdminPageSession(): Promise<AdminPageSessionState> {
  try {
    const verified = await requireOwnerSession({ allowPendingTotp: true });
    if (verified.totpEnabled && !verified.totpVerified) {
      return { status: "totp_required", email: verified.email };
    }
    return {
      status: "authenticated",
      email: verified.email,
      totpEnabled: verified.totpEnabled,
    };
  } catch (error) {
    if (error instanceof OwnerAuthError) {
      if (error.code === "TOTP_REQUIRED") {
        const session = await auth();
        return {
          status: "totp_required",
          email: session?.user?.email ?? getOwnerEmail(),
        };
      }
      if (error.status === 403) {
        return { status: "forbidden" };
      }
    }
    return { status: "unauthenticated" };
  }
}
