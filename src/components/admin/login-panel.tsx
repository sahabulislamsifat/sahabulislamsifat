"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { KeyRound, ShieldAlert, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface LoginPanelProps {
  step: "oauth" | "totp";
  email?: string;
  authConfigured: boolean;
  dbConfigured: boolean;
  errorCode?: string;
  signInAction: () => Promise<void>;
}

const ERROR_MESSAGES: Record<string, string> = {
  AccessDenied:
    "Access denied. Sign in is strictly limited to the verified owner account.",
  Configuration:
    "Authentication configuration is incomplete on this environment.",
  Verification: "Verification failed. Please retry authentication.",
};

export function LoginPanel({
  step,
  email,
  authConfigured,
  dbConfigured,
  errorCode,
  signInAction,
}: LoginPanelProps) {
  const router = useRouter();
  const [totpCode, setTotpCode] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);
  const [totpError, setTotpError] = React.useState<string | null>(null);

  const errorMessage = errorCode
    ? ERROR_MESSAGES[errorCode] ?? "Authentication failed. Please try again."
    : null;

  async function handleTotpSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setTotpError(null);
    setSubmitting(true);

    try {
      const response = await fetch("/api/auth/totp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: totpCode }),
      });

      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setTotpError(data.error ?? "Invalid verification code.");
        return;
      }

      router.replace("/admin");
      router.refresh();
    } catch {
      setTotpError("Unable to reach verification endpoint.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="flex min-h-screen items-center justify-center px-4 py-12"
      style={{ backgroundImage: "var(--admin-bg-gradient)" }}
    >
      <div
        className="w-full max-w-md rounded-sm border p-6 shadow-card backdrop-blur-md sm:p-8"
        style={{
          backgroundColor: "var(--admin-card-bg)",
          borderColor: "var(--admin-card-border)",
        }}
      >
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-full border border-border-strong bg-surface font-mono text-xs font-semibold text-text-primary">
              SI
            </div>
            <div className="min-w-0">
              <h1 className="text-base font-semibold tracking-tight text-text-primary">
                Control Plane Access
              </h1>
              <p className="truncate font-mono text-xs text-text-secondary">
                sahabulislamsifat.vercel.app
              </p>
            </div>
          </div>

          <Badge variant="status" className="font-mono text-[11px]">
            <span
              aria-hidden="true"
              className="size-1.5 rounded-full bg-accent"
            />
            <span>Owner Only</span>
          </Badge>
        </div>

        {errorMessage && (
          <div
            role="alert"
            className="mb-5 flex items-start gap-2.5 rounded-sm border border-destructive/40 bg-destructive/10 p-3 text-xs text-destructive"
          >
            <ShieldAlert className="mt-0.5 size-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {step === "totp" ? (
          <form onSubmit={handleTotpSubmit} className="space-y-4">
            <div className="rounded-sm border border-border-subtle bg-subtle p-3 text-xs text-text-secondary">
              <div className="flex items-center gap-2 font-medium text-text-primary">
                <KeyRound className="size-3.5 text-accent" />
                <span>Two-Factor Verification Required</span>
              </div>
              <p className="mt-1 font-mono text-[11px] text-text-muted">
                Signed in as {email}
              </p>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="totp-code"
                className="block text-xs font-medium text-text-secondary"
              >
                Authenticator Code
              </label>
              <Input
                id="totp-code"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                placeholder="000000"
                value={totpCode}
                onChange={(event) =>
                  setTotpCode(event.target.value.replace(/\D/g, ""))
                }
                className="font-mono tracking-[0.28em]"
                required
              />
            </div>

            {totpError && (
              <p role="alert" className="text-xs text-destructive">
                {totpError}
              </p>
            )}

            <Button type="submit" className="w-full" disabled={submitting}>
              {submitting ? "Verifying..." : "Verify TOTP Code"}
            </Button>
          </form>
        ) : (
          <div className="space-y-5">
            <div className="space-y-2 rounded-sm border border-border-subtle bg-subtle p-3.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-text-secondary">Google OAuth</span>
                <span className="font-mono text-text-primary">
                  {authConfigured ? "Configured" : "Env Pending"}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-text-secondary">Prisma Postgres</span>
                <span className="font-mono text-text-primary">
                  {dbConfigured ? "Configured" : "Env Pending"}
                </span>
              </div>
            </div>

            <form action={signInAction}>
              <Button
                type="submit"
                className="w-full"
                disabled={!authConfigured || !dbConfigured}
              >
                <ShieldCheck className="size-4" />
                <span>Continue with Google</span>
              </Button>
            </form>

            {(!authConfigured || !dbConfigured) && (
              <p className="text-xs leading-relaxed text-text-muted">
                Configure <code className="font-mono">AUTH_SECRET</code>,{" "}
                <code className="font-mono">AUTH_GOOGLE_ID</code>,{" "}
                <code className="font-mono">AUTH_GOOGLE_SECRET</code>, and{" "}
                <code className="font-mono">DATABASE_URL</code> in{" "}
                <code className="font-mono">.env.local</code> before signing in.
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
