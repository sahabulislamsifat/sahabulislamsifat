import type { HomeProject } from "@/lib/home-data";
import { cn } from "@/lib/utils";

interface SchematicPreviewProps {
  variant: HomeProject["previewVariant"];
  className?: string;
}

export function SchematicPreview({
  variant,
  className,
}: SchematicPreviewProps) {
  switch (variant) {
    case "booking":
      return (
        <div
          aria-hidden="true"
          className={cn(
            "flex h-full min-h-[190px] flex-col justify-between rounded-sm border border-border-subtle bg-subtle p-4 font-mono text-[11px]",
            className
          )}
        >
          <div className="flex items-center justify-between border-b border-border-subtle pb-2.5">
            <span className="text-[10px] tracking-[0.12em] text-text-muted uppercase">
              BOOKING STATE · RBAC + TOTP
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border-subtle bg-surface px-2 py-0.5 text-[10px] text-text-primary">
              <span className="size-1.5 rounded-full bg-emerald-500" />
              <span>SSLCommerz Verified</span>
            </span>
          </div>

          <div className="my-4 grid grid-cols-3 gap-2">
            {[
              { step: "01", label: "Search", active: false },
              { step: "02", label: "Verify", active: true },
              { step: "03", label: "Confirm", active: false },
            ].map((node) => (
              <div
                key={node.step}
                className={cn(
                  "rounded-sm border px-2.5 py-2",
                  node.active
                    ? "border-accent bg-accent-soft text-text-primary"
                    : "border-border-subtle bg-surface text-text-secondary"
                )}
              >
                <div className="text-[10px] text-text-muted">{node.step}</div>
                <div className="mt-0.5 font-medium">{node.label}</div>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between rounded-sm border border-border-subtle bg-surface px-3 py-2 text-[10px] text-text-secondary">
            <span>4-Tier RBAC · Google OAuth</span>
            <span className="text-accent">Zero-CLS</span>
          </div>
        </div>
      );

    case "sneaker3d":
      return (
        <div
          aria-hidden="true"
          className={cn(
            "flex h-full min-h-[190px] flex-col justify-between rounded-sm border border-border-subtle bg-[#07090d] p-4 font-mono text-[11px] text-[#f4f6fa]",
            className
          )}
        >
          <div className="flex items-center justify-between border-b border-white/10 pb-2.5 text-[10px] text-[#98a2b3]">
            <span>PURE-BLACK 3D STAGE</span>
            <span className="text-[#0ea5e9]">60FPS · DRACO GLB</span>
          </div>

          <svg
            viewBox="0 0 320 96"
            className="my-2 h-24 w-full"
            fill="none"
          >
            <ellipse
              cx="160"
              cy="76"
              rx="118"
              ry="12"
              stroke="#0ea5e9"
              strokeOpacity="0.4"
              strokeWidth="1"
              strokeDasharray="4 4"
            />
            <path
              d="M78 62 C106 28, 154 20, 196 36 L246 52 C258 56, 254 68, 238 68 L88 68 C76 68, 72 65, 78 62 Z"
              stroke="#f4f6fa"
              strokeOpacity="0.82"
              strokeWidth="1.4"
            />
            <path
              d="M110 50 L156 42 L202 52"
              stroke="#0ea5e9"
              strokeWidth="1.4"
            />
            <circle cx="160" cy="76" r="2.5" fill="#0ea5e9" />
          </svg>

          <div className="flex items-center justify-between gap-1 text-[10px]">
            <div className="flex items-center gap-1">
              {["01", "02", "03", "04", "05"].map((stage, idx) => (
                <span
                  key={stage}
                  className={cn(
                    "rounded-sm border px-1.5 py-0.5",
                    idx === 2
                      ? "border-[#0ea5e9] bg-[#0ea5e9]/20 text-[#f4f6fa]"
                      : "border-white/10 bg-white/5 text-[#98a2b3]"
                  )}
                >
                  {stage}
                </span>
              ))}
            </div>
            <span className="text-[#98a2b3]">360° Orbit</span>
          </div>
        </div>
      );

    case "agency":
      return (
        <div
          aria-hidden="true"
          className={cn(
            "flex h-full min-h-[168px] flex-col justify-between rounded-sm border border-border-subtle bg-subtle p-3.5 font-mono text-[10px]",
            className
          )}
        >
          <div className="flex items-center justify-between border-b border-border-subtle pb-2 text-text-muted">
            <span>STUDIO GRID · INQUIRY API</span>
            <span>EXPRESS + PRISMA</span>
          </div>

          <div className="my-3 grid grid-cols-12 gap-2">
            <div className="col-span-7 space-y-1.5 rounded-sm border border-border-subtle bg-surface p-2.5">
              <div className="h-2 w-16 rounded-xs bg-accent/60" />
              <div className="h-1.5 w-full rounded-xs bg-border-strong" />
              <div className="h-1.5 w-4/5 rounded-xs bg-border-subtle" />
            </div>
            <div className="col-span-5 flex flex-col justify-between rounded-sm border border-border-subtle bg-surface p-2.5">
              <div className="h-6 rounded-xs border border-dashed border-accent/50 bg-accent-soft" />
              <div className="mt-1.5 h-1.5 w-3/4 rounded-xs bg-border-strong" />
            </div>
          </div>

          <div className="flex items-center justify-between text-text-secondary">
            <span>Web + Motion + Visual</span>
            <span className="text-accent">PostgreSQL</span>
          </div>
        </div>
      );

    case "marketplace":
      return (
        <div
          aria-hidden="true"
          className={cn(
            "flex h-full min-h-[168px] flex-col justify-between rounded-sm border border-border-subtle bg-subtle p-3.5 font-mono text-[10px]",
            className
          )}
        >
          <div className="flex items-center justify-between border-b border-border-subtle pb-2 text-text-muted">
            <span>LISTING · BID WORKFLOW</span>
            <span>ROLE-AWARE</span>
          </div>

          <div className="my-3 space-y-2">
            <div className="flex items-center justify-between rounded-sm border border-border-subtle bg-surface px-2.5 py-2">
              <span className="text-text-primary">Listing #042</span>
              <span className="rounded-full border border-border-subtle bg-subtle px-2 py-0.5 text-[9px] text-accent">
                Active Bid
              </span>
            </div>
            <div className="flex items-center justify-between rounded-sm border border-border-subtle bg-surface px-2.5 py-1.5 text-text-secondary">
              <span>Auth Guarded · Bid Validated</span>
              <span className="text-text-muted">REST</span>
            </div>
          </div>

          <div className="flex items-center justify-between text-text-secondary">
            <span>Seller &amp; Bidder Views</span>
            <span className="text-accent">PlantStore</span>
          </div>
        </div>
      );

    case "bidding":
      return (
        <div
          aria-hidden="true"
          className={cn(
            "flex h-full min-h-[168px] flex-col justify-between rounded-sm border border-border-subtle bg-subtle p-3.5 font-mono text-[10px]",
            className
          )}
        >
          <div className="flex items-center justify-between border-b border-border-subtle pb-2 text-text-muted">
            <span>MULTI-TENANT SAAS</span>
            <span className="text-accent">CUSTOM DOMAINS</span>
          </div>

          <div className="my-3 space-y-2">
            <div className="flex items-center justify-between rounded-sm border border-accent/40 bg-accent-soft px-2.5 py-1.5 text-text-primary">
              <span>merchant-domain.app</span>
              <span className="inline-flex items-center gap-1 text-[9px]">
                <span className="size-1.5 rounded-full bg-emerald-500" />
                <span>Live Ticker</span>
              </span>
            </div>
            <div className="grid grid-cols-3 gap-1.5 text-center text-[9px] text-text-secondary">
              <span className="rounded-sm border border-border-subtle bg-surface py-1">
                Super Admin
              </span>
              <span className="rounded-sm border border-border-subtle bg-surface py-1">
                Admin
              </span>
              <span className="rounded-sm border border-border-subtle bg-surface py-1">
                Merchant
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between text-text-secondary">
            <span>Tenant-Isolated Auctions</span>
            <span className="text-accent">RBAC</span>
          </div>
        </div>
      );
  }
}
