"use client";

import * as React from "react";
import type { TrafficBucket } from "@/lib/admin-analytics";
import { cn } from "@/lib/utils";

interface TrafficAreaChartProps {
  series: TrafficBucket[];
  viewMode: "chart" | "table";
}

export function TrafficAreaChart({ series, viewMode }: TrafficAreaChartProps) {
  const [hoveredIdx, setHoveredIdx] = React.useState<number | null>(null);
  const gradientId = React.useId();

  if (viewMode === "table") {
    return (
      <div className="max-h-[280px] overflow-y-auto rounded-sm border border-border-subtle bg-surface/60">
        <table className="w-full border-collapse text-left text-xs">
          <thead className="sticky top-0 border-b border-border-subtle bg-subtle font-mono text-[10px] tracking-[0.12em] text-text-muted uppercase">
            <tr>
              <th className="px-3.5 py-2.5">Period</th>
              <th className="px-3.5 py-2.5 text-right">Page Views</th>
              <th className="px-3.5 py-2.5">Relative Volume</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-subtle">
            {(() => {
              const maxViews = Math.max(1, ...series.map((s) => s.views));
              return series.map((bucket) => {
                const widthPct = Math.round((bucket.views / maxViews) * 100);
                return (
                  <tr
                    key={bucket.key}
                    className="transition-colors hover:bg-surface-hover"
                  >
                    <td className="px-3.5 py-2 font-mono text-text-secondary">
                      {bucket.label}
                    </td>
                    <td className="px-3.5 py-2 text-right font-mono font-medium text-text-primary tabular-nums">
                      {bucket.views}
                    </td>
                    <td className="w-36 px-3.5 py-2">
                      <div className="h-1.5 w-full overflow-hidden rounded-sm bg-subtle">
                        <div
                          className="h-full rounded-sm bg-accent"
                          style={{ width: `${widthPct}%` }}
                        />
                      </div>
                    </td>
                  </tr>
                );
              });
            })()}
          </tbody>
        </table>
      </div>
    );
  }

  const totalViews = series.reduce((sum, item) => sum + item.views, 0);
  if (series.length === 0 || totalViews === 0) {
    return (
      <div className="flex h-[260px] flex-col items-center justify-center rounded-sm border border-dashed border-border-subtle bg-subtle/40 p-6 text-center">
        <p className="font-mono text-xs text-text-secondary">
          No PageView hits recorded in this window yet.
        </p>
        <p className="mt-1.5 max-w-sm text-xs text-text-muted">
          Anonymous first-party visits to public routes appear here cleanly with zero cookies.
        </p>
      </div>
    );
  }

  const width = 640;
  const height = 230;
  const padLeft = 36;
  const padRight = 14;
  const padTop = 18;
  const padBottom = 30;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const maxY = Math.max(4, ...series.map((b) => b.views));
  const points = series.map((bucket, idx) => {
    const x =
      series.length === 1
        ? padLeft + plotW / 2
        : padLeft + (idx / (series.length - 1)) * plotW;
    const y = padTop + plotH - (bucket.views / maxY) * plotH;
    return { x, y, bucket };
  });

  const linePath = points
    .map((pt, i) => `${i === 0 ? "M" : "L"}${pt.x.toFixed(1)},${pt.y.toFixed(1)}`)
    .join(" ");
  const baselineY = (padTop + plotH).toFixed(1);
  const areaPath = `${linePath} L${points[points.length - 1].x.toFixed(1)},${baselineY} L${points[0].x.toFixed(1)},${baselineY} Z`;

  const yTicks = [0, Math.ceil(maxY / 2), maxY];
  const labelStep = Math.max(1, Math.ceil(series.length / 6));
  const activePoint =
    hoveredIdx !== null && points[hoveredIdx]
      ? points[hoveredIdx]
      : points[points.length - 1];

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between font-mono text-[11px] text-text-muted">
        <span>Peak: {Math.max(...series.map((s) => s.views))} hits/slot</span>
        <span className="text-text-primary tabular-nums">
          {activePoint.bucket.label} · {activePoint.bucket.views} views
        </span>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label="First-party PageView traffic trend"
        className="h-[235px] w-full select-none"
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.32" />
            <stop offset="100%" stopColor="var(--accent)" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {/* Horizontal Gridlines & Y Labels */}
        {yTicks.map((tick) => {
          const yPos = padTop + plotH - (tick / maxY) * plotH;
          return (
            <g key={tick}>
              <line
                x1={padLeft}
                x2={width - padRight}
                y1={yPos}
                y2={yPos}
                stroke="var(--border-subtle)"
                strokeDasharray="3 3"
              />
              <text
                x={padLeft - 8}
                y={yPos + 3}
                textAnchor="end"
                fill="var(--text-muted)"
                className="font-mono text-[10px]"
              >
                {tick}
              </text>
            </g>
          );
        })}

        {/* Area Fill & Stroke */}
        <path d={areaPath} fill={`url(#${gradientId})`} />
        <path
          d={linePath}
          fill="none"
          stroke="var(--accent)"
          strokeWidth="2"
          strokeLinejoin="round"
          strokeLinecap="round"
        />

        {/* Interactive Point Nodes */}
        {points.map((pt, idx) => {
          const isActive = idx === hoveredIdx;
          return (
            <g key={pt.bucket.key}>
              {idx % labelStep === 0 && (
                <text
                  x={pt.x}
                  y={height - 8}
                  textAnchor="middle"
                  fill="var(--text-muted)"
                  className="font-mono text-[9.5px]"
                >
                  {pt.bucket.label}
                </text>
              )}
              <circle
                cx={pt.x}
                cy={pt.y}
                r={isActive ? 4.5 : 2.5}
                fill={isActive ? "var(--accent)" : "var(--bg-surface)"}
                stroke="var(--accent)"
                strokeWidth="1.75"
              />
              <rect
                x={Math.max(padLeft, pt.x - plotW / (series.length * 2))}
                y={padTop}
                width={Math.max(12, plotW / series.length)}
                height={plotH}
                fill="transparent"
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                className={cn("cursor-crosshair")}
              />
            </g>
          );
        })}
      </svg>
    </div>
  );
}
