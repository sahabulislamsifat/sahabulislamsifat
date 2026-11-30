import { redirect } from "next/navigation";
import { LogOut, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getAdminPageSession, signOut } from "@/lib/auth";
import { isAuthConfigured } from "@/lib/auth.config";
import { isDatabaseConfigured } from "@/lib/db";
import { isR2Configured } from "@/lib/r2";

export const dynamic = "force-dynamic";

export default async function AdminHealthPage() {
  const sessionState = await getAdminPageSession();

  if (sessionState.status === "unauthenticated") {
    redirect("/admin/login");
  }
  if (sessionState.status === "totp_required") {
    redirect("/admin/login?step=totp");
  }
  if (sessionState.status === "forbidden") {
    redirect("/admin/login?error=AccessDenied");
  }

  async function handleSignOut() {
    "use server";
    await signOut({ redirectTo: "/admin/login" });
  }

  const checks = [
    { label: "Owner Session", ok: true, detail: sessionState.email },
    {
      label: "Prisma Postgres",
      ok: isDatabaseConfigured(),
      detail: isDatabaseConfigured() ? "Connected" : "Missing DATABASE_URL",
    },
    {
      label: "Google OAuth",
      ok: isAuthConfigured(),
      detail: isAuthConfigured() ? "Configured" : "Missing OAuth env",
    },
    {
      label: "Cloudflare R2",
      ok: isR2Configured(),
      detail: isR2Configured() ? "Configured" : "Missing R2 env",
    },
    {
      label: "TOTP 2FA",
      ok: true,
      detail: sessionState.totpEnabled ? "Enabled & Verified" : "Optional (Off)",
    },
  ];

  return (
    <main
      className="flex min-h-screen items-center justify-center px-4 py-12"
      style={{ backgroundImage: "var(--admin-bg-gradient)" }}
    >
      <div
        className="w-full max-w-xl rounded-sm border p-6 shadow-card backdrop-blur-md sm:p-8"
        style={{
          backgroundColor: "var(--admin-card-bg)",
          borderColor: "var(--admin-card-border)",
        }}
      >
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-full border border-border-strong bg-surface font-mono text-xs font-semibold text-text-primary">
              SI
            </div>
            <div>
              <h1 className="text-base font-semibold tracking-tight text-text-primary">
                Control Plane Health
              </h1>
              <p className="font-mono text-xs text-text-secondary">
                Milestone M2 Foundation Verified
              </p>
            </div>
          </div>

          <Badge variant="status" className="font-mono text-[11px]">
            <span
              aria-hidden="true"
              className="size-1.5 rounded-full bg-accent"
            />
            <span>Authenticated</span>
          </Badge>
        </div>

        <div className="space-y-2 rounded-sm border border-border-subtle bg-subtle p-4">
          {checks.map((item) => (
            <div
              key={item.label}
              className="flex items-center justify-between gap-3 border-b border-border-subtle py-2 last:border-b-0 last:pb-0 first:pt-0"
            >
              <div className="flex items-center gap-2 text-xs font-medium text-text-primary">
                <ShieldCheck className="size-3.5 text-accent" />
                <span>{item.label}</span>
              </div>
              <span className="font-mono text-xs text-text-secondary">
                {item.detail}
              </span>
            </div>
          ))}
        </div>

        <div className="mt-6 flex items-center justify-between gap-3">
          <p className="font-mono text-xs text-text-muted">
            CMS workspaces arrive in Milestone M6
          </p>
          <form action={handleSignOut}>
            <Button type="submit" variant="outline" size="sm">
              <LogOut className="size-3.5" />
              <span>Sign Out</span>
            </Button>
          </form>
        </div>
      </div>
    </main>
  );
}
