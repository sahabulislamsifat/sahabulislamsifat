"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { BarChart3, Table2 } from "lucide-react";
import { ADMIN_RANGE_OPTIONS } from "@/components/admin/admin-formatters";
import type { TrafficRange } from "@/lib/admin-analytics";

export function AdminRangeSwitch({
  range,
  loading,
  layoutId,
  onSelectRange,
  labels = { "24h": "24 hours", "7d": "7 days", "30d": "30 days" },
  ariaLabel = "Analytics timeframe",
}: {
  range: TrafficRange;
  loading?: boolean;
  layoutId: string;
  onSelectRange: (next: TrafficRange) => void;
  labels?: Record<TrafficRange, string>;
  ariaLabel?: string;
}) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className="cms-seg-track"
    >
      {ADMIN_RANGE_OPTIONS.map((opt) => {
        const active = range === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            disabled={loading}
            onClick={() => onSelectRange(opt.value)}
            aria-pressed={active}
            data-active={active ? "true" : "false"}
            className="cms-seg-item"
          >
            {active ? (
              <motion.span
                layoutId={layoutId}
                aria-hidden="true"
                transition={{
                  type: "spring",
                  stiffness: 420,
                  damping: 32,
                }}
                className="cms-seg-pill"
              />
            ) : null}
            <span>{labels[opt.value] ?? opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}

export function AdminChartViewSwitch({
  viewMode,
  layoutId,
  onChange,
  labels = { chart: "Chart", table: "Table" },
  ariaLabel = "Traffic visualization view",
}: {
  viewMode: "chart" | "table";
  layoutId: string;
  onChange: (next: "chart" | "table") => void;
  labels?: { chart: string; table: string };
  ariaLabel?: string;
}) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className="cms-seg-track"
    >
      {(
        [
          { id: "chart", label: labels.chart, Icon: BarChart3 },
          { id: "table", label: labels.table, Icon: Table2 },
        ] as const
      ).map(({ id, label, Icon }) => {
        const active = viewMode === id;
        return (
          <button
            key={id}
            type="button"
            onClick={() => onChange(id)}
            aria-pressed={active}
            data-active={active ? "true" : "false"}
            className="cms-seg-item"
          >
            {active ? (
              <motion.span
                layoutId={layoutId}
                aria-hidden="true"
                transition={{
                  type: "spring",
                  stiffness: 420,
                  damping: 32,
                }}
                className="cms-seg-pill"
              />
            ) : null}
            <Icon className="size-3.5 text-primary-text" />
            <span>{label}</span>
          </button>
        );
      })}
    </div>
  );
}

export function AdminRankedBarList({
  rows,
  emptyLabel,
}: {
  rows: Array<{ key: string; label: string; count: number; sharePct: number }>;
  emptyLabel: string;
}) {
  if (rows.length === 0) {
    return (
      <p className="py-6 text-center font-mono text-xs text-muted-foreground">
        {emptyLabel}
      </p>
    );
  }

  const maxCount = Math.max(1, ...rows.map((r) => r.count));

  return (
    <ul className="m-0 mt-3 grid list-none gap-1 p-0">
      {rows.map((row) => {
        const ratio = Math.max(0.03, row.count / maxCount);
        return (
          <li
            key={row.key}
            className="cms-ranked-row grid gap-1.5 rounded-xs px-2 py-1.5"
          >
            <div className="flex items-baseline justify-between gap-3">
              <span className="truncate font-mono text-[12px] font-medium text-foreground">
                {row.label}
              </span>
              <span className="flex shrink-0 items-baseline gap-2 font-mono text-[11px] tabular-nums">
                <span className="font-semibold text-foreground">{row.count}</span>
                <span className="min-w-[3ch] text-right text-muted-foreground">
                  {row.sharePct}%
                </span>
              </span>
            </div>
            <span aria-hidden="true" className="cms-bar-track">
              <span
                className="cms-bar-fill"
                style={{ "--cms-bar": ratio } as React.CSSProperties}
              />
            </span>
          </li>
        );
      })}
    </ul>
  );
}
