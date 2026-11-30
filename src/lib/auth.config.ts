import type { NextAuthConfig } from "next-auth";
import Google from "next-auth/providers/google";

declare module "next-auth" {
  interface Session {
    sessionNonce?: string;
    user: {
      email: string;
      name?: string | null;
      image?: string | null;
    };
  }
}

export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 12; // 12 hours

export function getOwnerEmail(): string {
  return (
    process.env.OWNER_EMAIL?.trim() || "sahabulislamsifat@gmail.com"
  ).toLowerCase();
}

export function isAuthConfigured(): boolean {
  return Boolean(
    process.env.AUTH_SECRET?.trim() &&
      process.env.AUTH_GOOGLE_ID?.trim() &&
      process.env.AUTH_GOOGLE_SECRET?.trim()
  );
}

export const authConfig = {
  trustHost: true,
  session: {
    strategy: "jwt",
    maxAge: SESSION_MAX_AGE_SECONDS,
  },
  pages: {
    signIn: "/admin/login",
    error: "/admin/login",
  },
  providers: [
    Google({
      clientId: process.env.AUTH_GOOGLE_ID ?? "",
      clientSecret: process.env.AUTH_GOOGLE_SECRET ?? "",
      authorization: {
        params: {
          prompt: "select_account",
        },
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      const mutableToken = token as typeof token & { sessionNonce?: string };
      if (user?.email) {
        mutableToken.email = user.email.toLowerCase();
        mutableToken.sessionNonce = globalThis.crypto.randomUUID();
      }
      return mutableToken;
    },
    session({ session, token }) {
      const tokenWithNonce = token as typeof token & { sessionNonce?: string };
      if (session.user && token.email) {
        session.user.email = token.email.toLowerCase();
      }
      if (tokenWithNonce.sessionNonce) {
        session.sessionNonce = tokenWithNonce.sessionNonce;
      }
      return session;
    },
  },
} satisfies NextAuthConfig;
