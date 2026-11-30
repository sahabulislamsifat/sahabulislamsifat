"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { SPRING_PHYSICS } from "@/lib/motion";
import type { SiteConfigPayload } from "@/lib/validations";
import { cn } from "@/lib/utils";

interface LayerInspectorCardProps {
  layer: SiteConfigPayload["stackLayers"][number];
  layerIndex: number;
  totalLayers: number;
  isTracing: boolean;
}

export function LayerInspectorCard({
  layer,
  layerIndex,
  totalLayers,
  isTracing,
}: LayerInspectorCardProps) {
  const progressLabel = `${String(layerIndex + 1).padStart(2, "0")} / ${String(totalLayers).padStart(2, "0")}`;

  return (
    <motion.div
      key={layer.index}
      initial={{ opacity: 0.88, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={SPRING_PHYSICS}
      className="rounded-sm border border-border-subtle bg-surface p-5 shadow-card"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2 font-mono text-[11px] tracking-[0.14em] text-text-muted uppercase tabular-nums">
            <span>Layer {progressLabel}</span>
            {isTracing && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/40 bg-accent-soft px-2 py-0.5 text-[10px] font-medium tracking-normal text-accent normal-case">
                <span
                  aria-hidden="true"
                  className="size-1.5 rounded-full bg-accent"
                />
                <span>Tracing</span>
              </span>
            )}
          </div>
          <h2 className="text-lg font-semibold tracking-tight text-text-primary">
            {layer.index} · {layer.title}
          </h2>
        </div>

        <span className="rounded-sm border border-border-subtle bg-subtle px-2 py-1 font-mono text-[11px] text-accent tabular-nums">
          {progressLabel}
        </span>
      </div>

      <p className="mt-2 text-sm leading-relaxed text-text-secondary">
        {layer.role}
      </p>

      {/* Stack Badges */}
      <div className="mt-3.5 flex flex-wrap gap-1.5">
        {layer.stack.map((tech) => (
          <Badge
            key={tech}
            variant="secondary"
            className="rounded-sm font-mono text-[11px]"
          >
            {tech}
          </Badge>
        ))}
      </div>

      {/* 3-Row Tabular Mono Trace Preview */}
      <div className="mt-4 rounded-sm border border-border-subtle bg-subtle p-3 font-mono text-xs tabular-nums">
        <div className="mb-2 flex items-center justify-between text-[10px] tracking-[0.14em] text-text-muted uppercase">
          <span>Request Trace</span>
          <span>{layer.title}</span>
        </div>
        <div className="space-y-1.5">
          {layer.trace.slice(0, 3).map((line, idx) => (
            <div
              key={line}
              className={cn(
                "flex items-center gap-2.5 rounded-sm px-2 py-1 transition-colors",
                isTracing && idx === 0
                  ? "bg-accent-soft text-text-primary"
                  : "text-text-secondary"
              )}
            >
              <span className="text-[11px] text-accent">
                0{idx + 1}
              </span>
              <span className="truncate">{line}</span>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
