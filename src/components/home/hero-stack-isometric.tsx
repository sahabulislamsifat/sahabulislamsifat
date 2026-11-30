"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { SPRING_PHYSICS } from "@/lib/motion";
import type { SiteConfigPayload } from "@/lib/validations";
import { cn } from "@/lib/utils";

interface HeroStackIsometricProps {
  layers: SiteConfigPayload["stackLayers"];
  activeIndex: number;
  tracingIndex: number | null;
  isPulledApart: boolean;
  onSelectLayer: (index: number) => void;
}

export function HeroStackIsometric({
  layers,
  activeIndex,
  tracingIndex,
  isPulledApart,
  onSelectLayer,
}: HeroStackIsometricProps) {
  const stepGap = isPulledApart ? 36 : 24;
  const stageHeight = isPulledApart ? 356 : 284;

  return (
    <div
      className="relative flex w-full flex-col items-center justify-between overflow-hidden rounded-sm border border-border-subtle bg-subtle/60 px-5 pt-6 pb-4"
      style={{ minHeight: `${stageHeight}px` }}
    >
      {/* Subtle radial glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            "radial-gradient(circle at 42% 38%, var(--accent-soft), transparent 65%)",
        }}
      />

      <div
        role="group"
        aria-label="Interactive 6-layer full-stack architecture stack"
        className="relative w-full max-w-[420px]"
        style={{
          height: `${isPulledApart ? 286 : 220}px`,
          perspective: "920px",
          transition: "height 260ms cubic-bezier(0.22, 1, 0.36, 1)",
        }}
      >
        {layers.map((layer, index) => {
          const isActive = index === activeIndex;
          const isTracing = index === tracingIndex;
          const baseY = index * stepGap;
          const liftY = isActive || isTracing ? -6 : 0;

          return (
            <motion.button
              key={layer.index}
              type="button"
              onClick={() => onSelectLayer(index)}
              onMouseEnter={() => onSelectLayer(index)}
              onFocus={() => onSelectLayer(index)}
              aria-pressed={isActive}
              animate={{
                y: baseY + liftY,
              }}
              transition={SPRING_PHYSICS}
              style={{
                zIndex: layers.length - index,
              }}
              className="group absolute top-[36px] inset-x-0 flex h-[24px] cursor-pointer items-center justify-between gap-4 overflow-visible px-2 text-left outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              {/* True CSS 3D Isometric Plate (pointer-events-none prevents overlapping occlusions) */}
              <div
                aria-hidden="true"
                className="pointer-events-none relative flex h-[92px] w-[180px] shrink-0 items-center justify-center sm:w-[200px]"
              >
                <div
                  style={{
                    transform: "rotateX(55deg) rotateZ(-45deg)",
                  }}
                  className={cn(
                    "relative flex size-[112px] flex-col justify-between rounded-sm border p-2.5 transition-colors",
                    isActive || isTracing
                      ? "border-accent bg-surface shadow-card"
                      : "border-border-strong bg-surface/95 group-hover:border-accent/60"
                  )}
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-sm transition-colors"
                    style={{
                      backgroundColor:
                        isActive || isTracing
                          ? "var(--accent-soft)"
                          : "transparent",
                    }}
                  />
                  <div className="relative flex items-center justify-between">
                    <span
                      className={cn(
                        "font-mono text-[11px] font-semibold tabular-nums",
                        isActive || isTracing
                          ? "text-accent"
                          : "text-text-muted"
                      )}
                    >
                      {layer.index}
                    </span>
                    <span
                      aria-hidden="true"
                      className={cn(
                        "size-2 rounded-full transition-opacity",
                        isTracing
                          ? "bg-accent opacity-100"
                          : isActive
                            ? "bg-accent opacity-80"
                            : "bg-border-strong opacity-50"
                      )}
                    />
                  </div>
                  <span className="relative truncate font-mono text-[10px] font-medium text-text-primary">
                    {layer.title}
                  </span>
                </div>
              </div>

              {/* Right Callout Connector + Label */}
              <div className="flex min-w-0 flex-1 items-center gap-2.5">
                <span
                  aria-hidden="true"
                  className={cn(
                    "h-px w-5 shrink-0 transition-colors sm:w-8",
                    isActive || isTracing ? "bg-accent" : "bg-border-strong"
                  )}
                />
                <div className="min-w-0">
                  <div
                    className={cn(
                      "truncate font-mono text-xs font-medium transition-colors tabular-nums",
                      isActive || isTracing
                        ? "text-text-primary"
                        : "text-text-secondary"
                    )}
                  >
                    <span className="sr-only">Layer </span>
                    {layer.index} · {layer.title}
                  </div>
                </div>
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Isometric visual hint footer */}
      <div className="relative mt-3 flex w-full items-center justify-between border-t border-border-subtle pt-3 font-mono text-[10px] tracking-[0.12em] text-text-muted uppercase">
        <span>01 Interface → 06 Release</span>
        <span className="tabular-nums">
          {isPulledApart ? "Exploded view" : "Compact stack"}
        </span>
      </div>
    </div>
  );
}
