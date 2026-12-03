"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  KeyRound,
  Lock,
  Moon,
  ShieldAlert,
  ShieldCheck,
  Sun,
} from "lucide-react";
import { useTheme } from "@/components/providers/theme-provider";
import { useLocale } from "@/components/providers/locale-provider";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StatusBadge } from "@/components/ui/portfolio-primitives";
import { adminFetch } from "@/lib/admin-fetch";
import { getAdminCopy } from "@/lib/i18n/admin-copy";
import { cn } from "@/lib/utils";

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
  const { resolvedTheme, setThemeMode } = useTheme();
  const { locale, messages, setLocale } = useLocale();
  const copy = (text: string) => getAdminCopy(text, locale);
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
      const result = await adminFetch("/api/auth/totp/verify", {
        method: "POST",
        body: { code: totpCode },
        redirectOnUnauthorized: false,
      });

      if (!result.ok) {
        setTotpError(result.error);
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
    <main
      id="main-content"
      tabIndex={-1}
      data-slot="cms-access"
      className="cms-root grid min-h-dvh place-items-center px-4 py-10 text-foreground"
    >
      <div className="cms-panel w-full max-w-[440px] space-y-6 p-[clamp(24px,5vw,36px)]">
        {/* Top Mark & Owner Pill */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-sm border border-primary-line bg-primary-soft text-primary-text">
              <Lock className="size-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <div className="font-mono text-[10.5px] uppercase tracking-[0.13em] text-muted-foreground">
                {copy("SI · Control plane")}
              </div>
              <p className="truncate font-mono text-xs text-ink-soft">
                sahabulislamsifat.me
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <StatusBadge tone="accent">{copy("Owner Only")}</StatusBadge>
            <button
              type="button"
              onClick={() =>
                setThemeMode(resolvedTheme === "dark" ? "light" : "dark")
              }
              aria-label={copy(`Switch to ${resolvedTheme === "dark" ? "light" : "dark"} mode`)}
              className="grid size-8 place-items-center rounded-sm border border-line bg-surface-solid/80 text-muted-foreground transition-colors hover:border-line-strong hover:text-foreground"
            >
              {resolvedTheme === "dark" ? (
                <Sun className="size-3.5" />
              ) : (
                <Moon className="size-3.5" />
              )}
            </button>
          </div>
        </div>

        {/* Heading */}
        <div className="space-y-1.5">
          <h1 className="m-0 text-[clamp(1.45rem,3.6vw,1.8rem)] font-semibold leading-tight tracking-[-0.025em] text-foreground">
            {copy(step === "totp" ? "Two-factor verification" : "Sign in to your workspace")}
          </h1>
          <p className="m-0 text-sm leading-relaxed text-muted-foreground">
            {step === "totp"
              ? copy(`Enter the 6-digit authenticator code for ${email}.`)
              : copy("Continue with the verified owner Google account to manage content, media assets, and live releases.")}
          </p>
        </div>

        {errorMessage ? (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-sm border border-destructive/40 bg-destructive/10 p-3.5 text-xs text-destructive"
          >
            <ShieldAlert className="mt-0.5 size-4 shrink-0" />
            <span>{copy(errorMessage)}</span>
          </div>
        ) : null}

        {step === "totp" ? (
          <form onSubmit={handleTotpSubmit} className="space-y-4">
            <div className="cms-nested space-y-1 p-3.5 text-xs">
              <div className="flex items-center gap-2 font-medium text-foreground">
                <KeyRound className="size-3.5 text-primary-text" />
                <span>{copy("Authenticator verification active")}</span>
              </div>
              <p className="font-mono text-[11px] text-muted-foreground">
                {copy("Session")}: {email}
              </p>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="totp-code"
                className="block text-xs font-medium text-ink-soft"
              >
                {copy("Authenticator Code")}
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

            {totpError ? (
              <p role="alert" className="text-xs text-destructive">
                {copy(totpError)}
              </p>
            ) : null}

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <Button type="submit" className="flex-1" disabled={submitting}>
                {copy(submitting ? "Verifying..." : "Verify TOTP Code")}
              </Button>
              <Link
                href="/"
                className={cn(buttonVariants({ variant: "ghost", size: "default" }))}
              >
                <span>{copy("Public site")}</span>
                <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </Link>
            </div>
          </form>
        ) : (
          <div className="space-y-5">
            <div className="cms-nested space-y-2 p-3.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="text-ink-soft">{copy("Google OAuth")}</span>
                <span className="font-mono text-foreground">
                  {copy(authConfigured ? "Configured" : "Env Pending")}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-ink-soft">{copy("Prisma Postgres")}</span>
                <span className="font-mono text-foreground">
                  {copy(dbConfigured ? "Configured" : "Env Pending")}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <form action={signInAction} className="flex-1 min-w-[200px]">
                <Button
                  type="submit"
                  className="w-full"
                  disabled={!authConfigured || !dbConfigured}
                >
                  <ShieldCheck className="size-4" />
                  <span>{copy("Continue with Google")}</span>
                </Button>
              </form>

              <Link
                href="/"
                className={cn(buttonVariants({ variant: "ghost", size: "default" }))}
              >
                <span>{copy("Public site")}</span>
                <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </Link>
            </div>

            {!authConfigured || !dbConfigured ? (
              <p className="text-xs leading-relaxed text-muted-foreground">
                {copy("Configure AUTH_SECRET, AUTH_GOOGLE_ID, AUTH_GOOGLE_SECRET, and DATABASE_URL before signing in.")}
              </p>
            ) : null}
          </div>
        )}

        <div className="flex justify-end border-t border-line pt-4">
          <div
            role="group"
            data-slot="footer-locale-switcher"
            aria-label={messages.footer.languageLabel}
            className="inline-flex items-center gap-0.5 rounded-xs border border-line bg-surface-translucent p-0.5"
          >
            <button
              type="button"
              aria-pressed={locale === "en"}
              onClick={() => setLocale("en")}
              className={cn(
                "pressable cursor-pointer rounded-xs px-2.5 py-1 font-mono text-[11px] font-medium transition-colors",
                locale === "en"
                  ? "bg-foreground text-background"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              EN
            </button>
            <button
              type="button"
              aria-pressed={locale === "bn"}
              onClick={() => setLocale("bn")}
              className={cn(
                "pressable cursor-pointer rounded-xs px-2.5 py-1 text-[11.5px] font-medium transition-colors",
                locale === "bn"
                  ? "bg-foreground text-background"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              বাংলা
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
