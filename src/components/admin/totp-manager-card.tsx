"use client";

import * as React from "react";
import { KeyRound, ShieldCheck, ShieldOff } from "lucide-react";
import { AdminFieldLabel, AdminFrostedCard } from "@/components/admin/admin-ui";
import { useAdminWorkspace } from "@/components/admin/admin-workspace-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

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
  const [code, setCode] = React.useState("");
  const [busy, setBusy] = React.useState(false);

  async function handleStartSetup() {
    setBusy(true);
    try {
      const res = await fetch("/api/admin/totp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "setup" }),
      });
      const data = (await res.json()) as {
        setupSecret?: string;
        otpAuthUri?: string;
        setupToken?: string;
        error?: string;
      };

      if (!res.ok || !data.setupSecret || !data.otpAuthUri || !data.setupToken) {
        notify("error", data.error ?? "Unable to initialize TOTP setup.");
        return;
      }

      setSetupData({
        setupSecret: data.setupSecret,
        otpAuthUri: data.otpAuthUri,
        setupToken: data.setupToken,
      });
      setCode("");
    } catch {
      notify("error", "Network error initializing TOTP setup.");
    } finally {
      setBusy(false);
    }
  }

  async function handleEnable(event: React.FormEvent) {
    event.preventDefault();
    if (!setupData) return;

    setBusy(true);
    try {
      const res = await fetch("/api/admin/totp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "enable",
          secret: setupData.setupSecret,
          setupToken: setupData.setupToken,
          code,
        }),
      });
      const data = (await res.json()) as { totpEnabled?: boolean; error?: string };
      if (!res.ok || !data.totpEnabled) {
        notify("error", data.error ?? "Verification code failed.");
        return;
      }

      setTotpEnabled(true);
      setSetupData(null);
      setCode("");
      notify("success", "TOTP 2FA enabled and verified on this session.");
    } catch {
      notify("error", "Network error enabling TOTP 2FA.");
    } finally {
      setBusy(false);
    }
  }

  async function handleDisable(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    try {
      const res = await fetch("/api/admin/totp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "disable", code }),
      });
      const data = (await res.json()) as { totpEnabled?: boolean; error?: string };
      if (!res.ok) {
        notify("error", data.error ?? "Unable to disable TOTP 2FA.");
        return;
      }

      setTotpEnabled(false);
      setCode("");
      notify("success", "TOTP 2FA disabled on owner account.");
    } catch {
      notify("error", "Network error disabling TOTP 2FA.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <AdminFrostedCard className="mt-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle pb-4">
        <div className="flex items-center gap-2.5">
          <KeyRound className="size-4 text-accent" />
          <div>
            <h2 className="text-sm font-semibold text-text-primary">
              Two-Factor Authentication (TOTP)
            </h2>
            <p className="text-xs text-text-secondary">
              Optional RFC 6238 authenticator verification encrypted with AES-256-GCM.
            </p>
          </div>
        </div>

        <span
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[11px]",
            totpEnabled
              ? "border-emerald-500/35 bg-emerald-500/12 text-emerald-500"
              : "border-border-subtle bg-subtle text-text-muted"
          )}
        >
          <span
            className={cn(
              "size-1.5 rounded-full",
              totpEnabled ? "bg-emerald-500" : "bg-text-muted"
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
          <div className="flex items-center gap-2 rounded-sm border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-text-primary">
            <ShieldCheck className="size-4 shrink-0 text-emerald-500" />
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
              className="font-mono text-xs text-destructive"
            >
              <ShieldOff className="size-3.5" />
              <span>{busy ? "Disabling..." : "Disable 2FA"}</span>
            </Button>
          </div>
        </form>
      ) : setupData ? (
        <form onSubmit={handleEnable} className="mt-4 space-y-4">
          <div className="space-y-2 rounded-sm border border-border-subtle bg-subtle p-3.5 text-xs">
            <div className="font-medium text-text-primary">
              Add this setup key to your authenticator app (1Password, Google Authenticator, Authy):
            </div>
            <div className="rounded-sm border border-border-subtle bg-surface px-3 py-2 font-mono text-xs tracking-wider text-accent select-all">
              {setupData.setupSecret}
            </div>
            <div className="truncate font-mono text-[10px] text-text-muted select-all">
              {setupData.otpAuthUri}
            </div>
          </div>

          <div className="flex flex-wrap items-end gap-2">
            <div className="w-48">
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
              className="font-mono text-xs"
            >
              {busy ? "Verifying..." : "Verify & Enable 2FA"}
            </Button>

            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setSetupData(null)}
              className="font-mono text-xs"
            >
              Cancel
            </Button>
          </div>
        </form>
      ) : (
        <div className="mt-4 flex items-center justify-between gap-4">
          <p className="text-xs text-text-secondary">
            Enable an authenticator second factor when signing into the Control Plane.
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={busy}
            onClick={() => void handleStartSetup()}
            className="font-mono text-xs"
          >
            Set up TOTP 2FA
          </Button>
        </div>
      )}
    </AdminFrostedCard>
  );
}
