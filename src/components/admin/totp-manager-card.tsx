"use client";

import * as React from "react";
import {
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  KeyRound,
  Loader2,
  RefreshCw,
  ShieldCheck,
  ShieldOff,
} from "lucide-react";
import { AdminFieldLabel, AdminFrostedCard } from "@/components/admin/admin-ui";
import { useAdminWorkspace } from "@/components/admin/admin-workspace-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { adminFetch } from "@/lib/admin-fetch";
import { generateTotpQrSvg, svgToDataUrl } from "@/lib/totp-qr";
import { cn } from "@/lib/utils";

function formatBase32Groups(secret: string): string {
  return secret
    .replace(/\s+/g, "")
    .replace(/(.{4})/g, "$1 ")
    .trim();
}

export function TotpManagerCard({
  initialEnabled,
  keyConfigured,
}: {
  initialEnabled: boolean;
  keyConfigured: boolean;
}) {
  const { notify } = useAdminWorkspace();
  const [totpEnabled, setTotpEnabled] = React.useState(initialEnabled);
  const [setupData, setSetupData] = React.useState<{
    setupSecret: string;
    otpAuthUri: string;
    setupToken: string;
  } | null>(null);
  const [qrDataUrl, setQrDataUrl] = React.useState<string | null>(null);
  const [showOtpUri, setShowOtpUri] = React.useState(false);
  const [copiedKey, setCopiedKey] = React.useState(false);
  const [copiedUri, setCopiedUri] = React.useState(false);
  const [code, setCode] = React.useState("");
  const [busy, setBusy] = React.useState(false);

  async function handleCopyText(
    value: string,
    target: "key" | "uri"
  ): Promise<void> {
    try {
      await navigator.clipboard.writeText(value);
      if (target === "key") {
        setCopiedKey(true);
        window.setTimeout(() => setCopiedKey(false), 1800);
      } else {
        setCopiedUri(true);
        window.setTimeout(() => setCopiedUri(false), 1800);
      }
      notify("success", target === "key" ? "Copied Base32 setup key." : "Copied otpauth:// URI.");
    } catch {
      notify("error", "Clipboard permission blocked by browser.");
    }
  }

  async function handleStartSetup() {
    setBusy(true);
    try {
      const result = await adminFetch<{
        setupSecret?: string;
        otpAuthUri?: string;
        setupToken?: string;
      }>("/api/admin/totp", {
        method: "POST",
        body: { action: "setup" },
      });

      if (
        !result.ok ||
        !result.data.setupSecret ||
        !result.data.otpAuthUri ||
        !result.data.setupToken
      ) {
        notify(
          "error",
          result.ok ? "Unable to initialize TOTP setup." : result.error
        );
        return;
      }

      const svgMarkup = await generateTotpQrSvg(result.data.otpAuthUri);
      setQrDataUrl(svgToDataUrl(svgMarkup));
      setSetupData({
        setupSecret: result.data.setupSecret,
        otpAuthUri: result.data.otpAuthUri,
        setupToken: result.data.setupToken,
      });
      setShowOtpUri(false);
      setCopiedKey(false);
      setCopiedUri(false);
      setCode("");
    } catch {
      notify("error", "Unexpected error initializing TOTP setup.");
    } finally {
      setBusy(false);
    }
  }

  async function handleEnable(event: React.FormEvent) {
    event.preventDefault();
    if (!setupData) return;

    setBusy(true);
    try {
      const result = await adminFetch<{ totpEnabled?: boolean }>(
        "/api/admin/totp",
        {
          method: "POST",
          body: {
            action: "enable",
            secret: setupData.setupSecret,
            setupToken: setupData.setupToken,
            code,
          },
        }
      );
      if (!result.ok || !result.data.totpEnabled) {
        notify("error", result.ok ? "Verification code failed." : result.error);
        return;
      }

      setTotpEnabled(true);
      setSetupData(null);
      setQrDataUrl(null);
      setCode("");
      notify("success", "TOTP 2FA enabled and verified on this session.");
    } catch {
      notify("error", "Unexpected error enabling TOTP 2FA.");
    } finally {
      setBusy(false);
    }
  }

  async function handleDisable(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    try {
      const result = await adminFetch<{ totpEnabled?: boolean }>(
        "/api/admin/totp",
        {
          method: "POST",
          body: { action: "disable", code },
        }
      );
      if (!result.ok) {
        notify("error", result.error);
        return;
      }

      setTotpEnabled(false);
      setCode("");
      notify("success", "TOTP 2FA disabled on owner account.");
    } catch {
      notify("error", "Unexpected error disabling TOTP 2FA.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <AdminFrostedCard className="mt-6 rounded-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
        <div className="flex items-center gap-2.5">
          <KeyRound className="size-4 text-primary-text" />
          <div>
            <h2 className="text-sm font-semibold text-foreground">
              Two-Factor Authentication (TOTP)
            </h2>
            <p className="text-xs text-muted-foreground">
              Optional RFC 6238 authenticator verification encrypted with AES-256-GCM. Scannable QR is rendered locally in-browser.
            </p>
          </div>
        </div>

        <span
          className={cn(
            "inline-flex items-center gap-1.5 rounded-sm border px-2.5 py-0.5 font-mono text-[11px]",
            totpEnabled
              ? "border-success/35 bg-success/12 text-success"
              : "border-line bg-(--cms-well) text-muted-foreground"
          )}
        >
          <span
            className={cn(
              "size-1.5 rounded-full",
              totpEnabled ? "bg-success" : "bg-muted-foreground"
            )}
          />
          <span>{totpEnabled ? "Enabled" : "Off"}</span>
        </span>
      </div>

      {!keyConfigured ? (
        <p className="mt-4 font-mono text-xs text-amber-500">
          TOTP_ENCRYPTION_KEY is not configured in the environment. Add a 32-byte key to enable TOTP setup.
        </p>
      ) : totpEnabled ? (
        <form onSubmit={handleDisable} className="mt-4 space-y-3">
          <div className="flex items-center gap-2 rounded-sm border border-success/30 bg-success/10 p-3.5 text-xs text-foreground">
            <ShieldCheck className="size-4 shrink-0 text-success" />
            <span>
              Your owner session is protected by a 6-digit authenticator challenge.
            </span>
          </div>

          <div className="flex flex-wrap items-end gap-2">
            <div className="w-48">
              <AdminFieldLabel
                htmlFor="totp-disable-code"
                label="Current 6-digit code to disable"
              />
              <Input
                id="totp-disable-code"
                inputMode="numeric"
                maxLength={6}
                placeholder="000000"
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                className="font-mono tracking-[0.2em]"
                required
              />
            </div>

            <Button
              type="submit"
              variant="outline"
              size="sm"
              disabled={busy || code.length !== 6}
              className="rounded-sm font-mono text-xs text-destructive"
            >
              {busy ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <ShieldOff className="size-3.5" />
              )}
              <span>{busy ? "Disabling..." : "Disable 2FA"}</span>
            </Button>
          </div>
        </form>
      ) : setupData ? (
        <form onSubmit={handleEnable} className="mt-5">
          <div className="cms-nested grid gap-5 rounded-sm p-4 sm:p-5 md:grid-cols-[204px_minmax(0,1fr)] md:items-start">
            {/* Left: High-contrast White Quiet-Zone Local SVG QR */}
            <div className="flex flex-col items-center gap-2">
              <div className="rounded-sm border border-line bg-white p-3 shadow-xs">
                {qrDataUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={qrDataUrl}
                    alt="Scan TOTP setup QR code with authenticator app"
                    width={176}
                    height={176}
                    className="block size-[176px]"
                  />
                ) : (
                  <div className="grid size-[176px] place-items-center font-mono text-[11px] text-neutral-600">
                    Rendering SVG QR...
                  </div>
                )}
              </div>
              <span className="font-mono text-[10.5px] text-muted-foreground">
                1Password · Google Auth · Authy
              </span>
            </div>

            {/* Right: Formatted Base32 Key, URI Copy Toggle, Verification Input & Actions */}
            <div className="min-w-0 space-y-4">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-foreground">
                    Manual Base32 setup key
                  </span>
                  <div className="flex items-center gap-1.5">
                    <Button
                      type="button"
                      variant="outline"
                      size="xs"
                      onClick={() => void handleCopyText(setupData.setupSecret, "key")}
                      className="rounded-sm font-mono text-[11px]"
                    >
                      {copiedKey ? (
                        <Check className="size-3 text-success" />
                      ) : (
                        <Copy className="size-3" />
                      )}
                      <span>{copiedKey ? "Copied" : "Copy key"}</span>
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="xs"
                      disabled={busy}
                      onClick={() => void handleStartSetup()}
                      className="rounded-sm font-mono text-[11px]"
                    >
                      <RefreshCw className={cn("size-3", busy && "animate-spin")} />
                      <span>Regenerate</span>
                    </Button>
                  </div>
                </div>

                <div className="rounded-sm border border-line bg-surface-solid px-3 py-2 font-mono text-xs tracking-wider text-primary-text select-all break-all">
                  {formatBase32Groups(setupData.setupSecret)}
                </div>
              </div>

              <div className="space-y-1.5">
                <button
                  type="button"
                  aria-expanded={showOtpUri}
                  onClick={() => setShowOtpUri((prev) => !prev)}
                  className="inline-flex items-center gap-1 font-mono text-[11px] text-muted-foreground transition-colors hover:text-foreground"
                >
                  {showOtpUri ? (
                    <ChevronUp className="size-3.5" />
                  ) : (
                    <ChevronDown className="size-3.5" />
                  )}
                  <span>{showOtpUri ? "Hide otpauth:// URI" : "Show otpauth:// URI"}</span>
                </button>

                {showOtpUri ? (
                  <div className="flex items-center gap-2 rounded-sm border border-line bg-surface-solid p-2">
                    <code className="min-w-0 flex-1 truncate font-mono text-[10.5px] text-ink-soft select-all">
                      {setupData.otpAuthUri}
                    </code>
                    <Button
                      type="button"
                      variant="outline"
                      size="xs"
                      onClick={() => void handleCopyText(setupData.otpAuthUri, "uri")}
                      className="shrink-0 rounded-sm font-mono text-[10.5px]"
                    >
                      {copiedUri ? (
                        <Check className="size-3 text-success" />
                      ) : (
                        <Copy className="size-3" />
                      )}
                      <span>{copiedUri ? "Copied" : "Copy URI"}</span>
                    </Button>
                  </div>
                ) : null}
              </div>

              <div className="flex flex-wrap items-end gap-2 pt-1">
                <div className="w-44">
                  <AdminFieldLabel
                    htmlFor="totp-enable-code"
                    label="Confirm 6-digit code"
                  />
                  <Input
                    id="totp-enable-code"
                    inputMode="numeric"
                    maxLength={6}
                    placeholder="000000"
                    value={code}
                    onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                    className="font-mono tracking-[0.2em]"
                    required
                  />
                </div>

                <Button
                  type="submit"
                  size="sm"
                  disabled={busy || code.length !== 6}
                  className="rounded-sm font-mono text-xs"
                >
                  {busy ? (
                    <>
                      <Loader2 className="size-3.5 animate-spin" />
                      <span>Verifying...</span>
                    </>
                  ) : (
                    "Verify & Enable 2FA"
                  )}
                </Button>

                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setSetupData(null);
                    setQrDataUrl(null);
                    setCode("");
                  }}
                  className="rounded-sm font-mono text-xs"
                >
                  Cancel
                </Button>
              </div>
            </div>
          </div>
        </form>
      ) : (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
          <p className="text-xs text-muted-foreground">
            Enable an authenticator second factor when signing into your workspace.
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={busy}
            onClick={() => void handleStartSetup()}
            className="rounded-sm font-mono text-xs"
          >
            {busy ? (
              <>
                <Loader2 className="size-3.5 animate-spin" />
                <span>Initializing...</span>
              </>
            ) : (
              "Set up TOTP 2FA"
            )}
          </Button>
        </div>
      )}
    </AdminFrostedCard>
  );
}
