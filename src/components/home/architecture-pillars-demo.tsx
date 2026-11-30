"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SPRING_PHYSICS } from "@/lib/motion";
import { cn } from "@/lib/utils";

interface ArchitecturePillar {
  id: string;
  label: string;
  shortCode: string;
  failureMode: string;
}

const ARCHITECTURE_PILLARS: readonly ArchitecturePillar[] = [
  {
    id: "interface",
    label: "Interface",
    shortCode: "01",
    failureMode:
      "Without disciplined layout tokens and zero-FOUC hydration, users hit theme flashes, keyboard dead-ends, and layout shift.",
  },
  {
    id: "motion-3d",
    label: "Motion & 3D",
    shortCode: "02",
    failureMode:
      "Without GPU-composited springs and compressed Draco/WebP assets, 3D scenes stall main-thread frames and drop below 60fps.",
  },
  {
    id: "api-payments",
    label: "API & Payments",
    shortCode: "03",
    failureMode:
      "Without Zod schema guards and server-side gateway verification, malformed payloads or spoofed payment states slip through.",
  },
  {
    id: "auth-rbac",
    label: "Auth & RBAC",
    shortCode: "04",
    failureMode:
      "Without allow-listed OAuth, TOTP MFA, and server-enforced RBAC checks, private routes and tenant controls are exposed.",
  },
  {
    id: "data",
    label: "Data",
    shortCode: "05",
    failureMode:
      "Without relational integrity and isolated Draft vs. Live snapshots, unfinished CMS edits leak straight to public visitors.",
  },
  {
    id: "releases",
    label: "Releases",
    shortCode: "06",
    failureMode:
      "Without tagged CDN invalidation and presigned R2 uploads, published updates go stale or saturate application memory.",
  },
] as const;

export function ArchitecturePillarsDemo() {
  const [pulledIds, setPulledIds] = React.useState<string[]>([]);
  const [lastPulledId, setLastPulledId] = React.useState<string | null>(null);

  const pulledSet = React.useMemo(() => new Set(pulledIds), [pulledIds]);
  const intactCount = ARCHITECTURE_PILLARS.length - pulledIds.length;
  const allIntact = pulledIds.length === 0;

  // Compute physical beam tilt angle based on missing support positions (±1.4deg..±2.2deg)
  const beamTiltDeg = React.useMemo(() => {
    if (pulledIds.length === 0) return 0;

    let torque = 0;
    pulledIds.forEach((id) => {
      const idx = ARCHITECTURE_PILLARS.findIndex((p) => p.id === id);
      if (idx !== -1) {
        torque += idx - 2.5;
      }
    });

    if (Math.abs(torque) < 0.05) {
      const lastIdx = ARCHITECTURE_PILLARS.findIndex(
        (p) => p.id === lastPulledId
      );
      return lastIdx >= 3 ? 1.4 : -1.4;
    }

    return (
      Math.sign(torque) *
      Math.min(2.1, Math.max(1.4, Math.abs(torque) * 0.8))
    );
  }, [pulledIds, lastPulledId]);

  function togglePillar(id: string) {
    setPulledIds((prev) => {
      if (prev.includes(id)) {
        const next = prev.filter((item) => item !== id);
        if (lastPulledId === id) {
          setLastPulledId(next[next.length - 1] ?? null);
        }
        return next;
      }
      setLastPulledId(id);
      return [...prev, id];
    });
  }

  const activeFailurePillar =
    ARCHITECTURE_PILLARS.find((p) => p.id === lastPulledId) ??
    ARCHITECTURE_PILLARS.find((p) => pulledSet.has(p.id)) ??
    null;

  return (
    <section
      aria-labelledby="pillars-heading"
      className="border-t border-border-subtle py-20 lg:py-28"
    >
      <div className="rounded-sm border border-border-subtle bg-surface p-6 shadow-card sm:p-8">
        {/* Top Bar */}
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border-subtle pb-6">
          <div className="space-y-2">
            <p className="font-mono text-[11px] tracking-[0.14em] text-text-muted uppercase tabular-nums">
              {allIntact
                ? "ALL 6 IN PLACE"
                : `${intactCount} OF 6 IN PLACE`}
            </p>
            <h2
              id="pillars-heading"
              className="text-[clamp(1.75rem,3.2vw,2.75rem)] leading-[1.08] font-bold tracking-[-0.035em] text-text-primary"
            >
              Your users never notice any of this.
            </h2>
            <p className="max-w-[58ch] text-sm text-text-secondary">
              Pull out any engineering support below to inspect the failure mode
              prevented underneath the surface.
            </p>
          </div>

          <div
            role="status"
            aria-live="polite"
            className="inline-flex items-center gap-2 rounded-full border border-border-subtle bg-subtle px-3 py-1.5 font-mono text-xs text-text-primary"
          >
            <span
              aria-hidden="true"
              className={cn(
                "size-2 rounded-full",
                allIntact ? "bg-emerald-500" : "bg-amber-500"
              )}
            />
            <span>
              {allIntact ? "Everything works" : "Something's wrong"}
            </span>
          </div>
        </div>

        {/* Interactive Beam + 6 Vertical Support Pillars */}
        <div className="mt-8 rounded-sm border border-border-subtle bg-subtle/60 p-4 sm:p-6">
          {/* Horizontal "Your product" Beam */}
          <motion.div
            animate={{ rotate: beamTiltDeg }}
            transition={SPRING_PHYSICS}
            className={cn(
              "mb-6 flex h-12 w-full items-center justify-between rounded-sm border px-4 transition-colors",
              allIntact
                ? "border-border-strong bg-surface shadow-xs"
                : "border-amber-500/50 bg-surface shadow-xs"
            )}
          >
            <span className="font-mono text-xs font-semibold tracking-tight text-text-primary">
              Your product
            </span>
            <span className="font-mono text-[11px] text-text-muted tabular-nums">
              {allIntact ? "0.0° level" : `${beamTiltDeg.toFixed(1)}° tilt`}
            </span>
          </motion.div>

          {/* 6 Vertical Pillars */}
          <div className="grid grid-cols-2 gap-3 pb-10 sm:grid-cols-3 lg:grid-cols-6">
            {ARCHITECTURE_PILLARS.map((pillar) => {
              const isPulled = pulledSet.has(pillar.id);

              return (
                <div key={pillar.id} className="flex flex-col items-center">
                  {/* Connector Stem */}
                  <div
                    aria-hidden="true"
                    className={cn(
                      "mb-2 h-4 w-px transition-opacity",
                      isPulled
                        ? "bg-border-subtle opacity-25"
                        : "bg-accent opacity-80"
                    )}
                  />

                  <motion.button
                    type="button"
                    aria-pressed={isPulled}
                    onClick={() => togglePillar(pillar.id)}
                    animate={{
                      y: isPulled ? 42 : 0,
                      opacity: isPulled ? 0.52 : 1,
                    }}
                    transition={SPRING_PHYSICS}
                    className={cn(
                      "flex h-28 w-full cursor-pointer flex-col justify-between rounded-sm border p-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
                      isPulled
                        ? "border-dashed border-amber-500/60 bg-surface/60"
                        : "border-border-strong bg-surface hover:border-accent"
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] text-text-muted tabular-nums">
                        {pillar.shortCode}
                      </span>
                      <span
                        aria-hidden="true"
                        className={cn(
                          "size-1.5 rounded-full",
                          isPulled ? "bg-amber-500" : "bg-emerald-500"
                        )}
                      />
                    </div>

                    <div>
                      <div className="text-xs font-semibold text-text-primary">
                        {pillar.label}
                      </div>
                      <div className="mt-1 font-mono text-[10px] text-text-muted">
                        {isPulled ? "Pulled out" : "Pull out"}
                      </div>
                    </div>
                  </motion.button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Failure Explanation + Put Back Controls */}
        {activeFailurePillar && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={SPRING_PHYSICS}
            className="mt-5 flex flex-col gap-4 rounded-sm border border-amber-500/40 bg-subtle p-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="space-y-1">
              <p className="font-mono text-[11px] font-medium text-amber-500 uppercase">
                Missing Layer · {activeFailurePillar.label}
              </p>
              <p className="max-w-[68ch] text-sm leading-relaxed text-text-secondary">
                {activeFailurePillar.failureMode}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => togglePillar(activeFailurePillar.id)}
              >
                <span>Put {activeFailurePillar.label} back</span>
              </Button>

              {pulledIds.length > 1 && (
                <Button
                  type="button"
                  size="sm"
                  onClick={() => {
                    setPulledIds([]);
                    setLastPulledId(null);
                  }}
                >
                  <RotateCcw className="size-3.5" />
                  <span>Restore all</span>
                </Button>
              )}
            </div>
          </motion.div>
        )}
      </div>
    </section>
  );
}
