"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { usePrefersReducedMotion } from "@/components/ui/portfolio-primitives";
import type { TrafficBucket } from "@/lib/admin-analytics";
import {
  buildSplineAreaPath,
  monotonePath,
  niceAxisMax,
} from "@/lib/traffic-chart-spline";

interface TrafficAreaChartProps {
  series: TrafficBucket[];
  viewMode: "chart" | "table";
  labels?: {
    bucket: string;
    views: string;
    share: string;
    noTraffic: string;
    privacyNote: string;
    chartAria: string;
  };
}

const DEFAULT_LABELS = {
  bucket: "Bucket (GMT+6)",
  views: "Page views",
  share: "Relative share",
  noTraffic: "No PageView hits recorded in this window yet.",
  privacyNote: "Anonymous cookie-free visits to public routes appear here cleanly.",
  chartAria: "Traffic over time spline chart. Use left and right arrow keys to inspect points.",
};

const SVG_WIDTH = 640;
const SVG_HEIGHT = 192;
const PAD_X = 12;
const PAD_TOP = 16;
const PAD_BOTTOM = 14;

export function TrafficAreaChart({ series, viewMode, labels = DEFAULT_LABELS }: TrafficAreaChartProps) {
  const reducedMotion = usePrefersReducedMotion();
  const [hoveredIdx, setHoveredIdx] = React.useState<number | null>(null);
  const [focusedIdx, setFocusedIdx] = React.useState<number | null>(null);
  const [canvasWidth, setCanvasWidth] = React.useState(640);
  const wrapRef = React.useRef<HTMLDivElement | null>(null);
  const id = React.useId();
  const gradientId = `${id}-fill`;
  const clipId = `${id}-clip`;

  React.useEffect(() => {
    const el = wrapRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    setCanvasWidth(el.getBoundingClientRect().width || 640);
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setCanvasWidth(entry.contentRect.width);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [viewMode]);

  if (viewMode === "table") {
    const maxViews = Math.max(1, ...series.map((s) => s.views));
    return (
      <div className="max-h-[300px] overflow-auto rounded-sm border border-line bg-(--cms-well)">
        <table className="w-full border-collapse text-left text-[13px] tabular-nums">
          <thead className="sticky top-0 border-b border-line bg-surface-solid text-[11.5px] text-muted-foreground">
            <tr>
              <th scope="col" className="px-3.5 py-2.5 font-medium">
                {labels.bucket}
              </th>
              <th scope="col" className="px-3.5 py-2.5 text-right font-medium">
                {labels.views}
              </th>
              <th scope="col" className="px-3.5 py-2.5 font-medium">
                {labels.share}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {series.map((bucket) => {
              const ratio = Math.max(0.02, bucket.views / maxViews);
              return (
                <tr
                  key={bucket.key}
                  className="transition-colors hover:bg-[color-mix(in_srgb,var(--theme-ink)_3%,transparent)]"
                >
                  <th
                    scope="row"
                    className="px-3.5 py-2 font-mono text-[12px] font-normal text-ink-soft"
                  >
                    {bucket.label}
                  </th>
                  <td className="px-3.5 py-2 text-right font-mono font-medium text-foreground">
                    {bucket.views}
                  </td>
                  <td className="w-40 px-3.5 py-2">
                    <span aria-hidden="true" className="cms-bar-track">
                      <span
                        className="cms-bar-fill"
                        style={
                          {
                            "--cms-bar": bucket.views === 0 ? 0 : ratio,
                          } as React.CSSProperties
                        }
                      />
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    );
  }

  const totalViews = series.reduce((sum, item) => sum + item.views, 0);
  if (series.length === 0 || totalViews === 0) {
    return (
      <div className="cms-nested flex h-[248px] flex-col items-center justify-center border-dashed p-6 text-center">
        <p className="font-mono text-xs text-foreground">
          {labels.noTraffic}
        </p>
        <p className="mt-1.5 max-w-sm text-xs text-muted-foreground">
          {labels.privacyNote}
        </p>
      </div>
    );
  }

  const plotBottom = SVG_HEIGHT - PAD_BOTTOM;
  const rawMax = Math.max(1, ...series.map((b) => b.views));
  const yMax = niceAxisMax(rawMax);
  const last = Math.max(0, series.length - 1);

  const coords = series.map((bucket, idx) => {
    const x =
      series.length === 1
        ? PAD_X + (SVG_WIDTH - 2 * PAD_X) / 2
        : PAD_X + (idx / last) * (SVG_WIDTH - 2 * PAD_X);
    const y = plotBottom - (bucket.views / yMax) * (plotBottom - PAD_TOP);
    return { x, y, bucket };
  });

  const linePath = monotonePath(coords);
  const areaPath = buildSplineAreaPath(coords, plotBottom);
  const gridLines = [PAD_TOP, (PAD_TOP + plotBottom) / 2, plotBottom];
  const yLabels = [yMax, Math.round(yMax / 2), 0];

  const activeIdx = hoveredIdx ?? focusedIdx;
  const activeCoord = activeIdx !== null ? coords[activeIdx] : undefined;
  const labelStep = Math.max(1, Math.ceil(series.length / 6));

  const tooltipWidth = Math.min(220, Math.max(140, canvasWidth - 16));
  const crossPx = activeCoord ? (activeCoord.x / SVG_WIDTH) * canvasWidth : 0;
  const tooltipLeft = Math.max(
    4,
    Math.min(canvasWidth - tooltipWidth - 4, crossPx - tooltipWidth / 2)
  );

  function updateFromPointer(clientX: number, el: HTMLDivElement) {
    if (series.length === 0) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    const svgX = ((clientX - rect.left) / rect.width) * SVG_WIDTH;
    const ratio = (svgX - PAD_X) / Math.max(1, SVG_WIDTH - 2 * PAD_X);
    const nextIdx = Math.max(0, Math.min(last, Math.round(ratio * last)));
    setHoveredIdx(nextIdx);
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <span className="font-mono text-[11px]">
          Peak: {rawMax} views/slot · Total: {totalViews}
        </span>
        <span className="font-mono text-[11px] text-foreground tabular-nums">
          {activeCoord
            ? `${activeCoord.bucket.label} · ${activeCoord.bucket.views} views`
            : `Latest: ${series[last]?.label} · ${series[last]?.views ?? 0} views`}
        </span>
      </div>

      <div className="grid min-w-0 grid-cols-[auto_minmax(0,1fr)] gap-x-2.5 gap-y-2">
        {/* Y-Axis Labels */}
        <div
          aria-hidden="true"
          className="flex h-48 flex-col justify-between py-2 text-right font-mono text-[10.5px] text-muted-foreground tabular-nums sm:h-56"
        >
          {yLabels.map((label) => (
            <span key={label}>{label}</span>
          ))}
        </div>

        {/* Interactive Spline Canvas */}
        <div
          ref={wrapRef}
          tabIndex={0}
          role="application"
          aria-label={labels.chartAria}
          onPointerMove={(e) => updateFromPointer(e.clientX, e.currentTarget)}
          onPointerLeave={() => setHoveredIdx(null)}
          onBlur={() => setFocusedIdx(null)}
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft") {
              e.preventDefault();
              setFocusedIdx((curr) =>
                curr === null ? last : Math.max(0, curr - 1)
              );
            } else if (e.key === "ArrowRight") {
              e.preventDefault();
              setFocusedIdx((curr) =>
                curr === null ? 0 : Math.min(last, curr + 1)
              );
            } else if (e.key === "Escape") {
              setFocusedIdx(null);
              setHoveredIdx(null);
            }
          }}
          className="relative h-48 w-full cursor-crosshair select-none outline-hidden focus-visible:ring-2 focus-visible:ring-ring sm:h-56"
        >
          {activeCoord ? (
            <div
              className="cms-chart-tooltip px-3 py-1.5 text-[11.5px]"
              style={{
                left: `${tooltipLeft}px`,
                width: `${tooltipWidth}px`,
              }}
            >
              <div className="font-mono text-[10.5px] text-muted-foreground">
                {activeCoord.bucket.label} (GMT+6)
              </div>
              <div className="mt-0.5 flex items-center justify-between font-mono font-semibold text-foreground tabular-nums">
                <span>{labels.views}</span>
                <span className="text-primary-text">
                  {activeCoord.bucket.views}
                </span>
              </div>
            </div>
          ) : null}

          <svg
            aria-hidden="true"
            viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
            preserveAspectRatio="none"
            className="block size-full"
          >
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="0%"
                  stopColor="var(--theme-accent)"
                  stopOpacity="0.22"
                />
                <stop
                  offset="100%"
                  stopColor="var(--theme-accent)"
                  stopOpacity="0"
                />
              </linearGradient>
              <clipPath id={clipId}>
                <motion.rect
                  x={0}
                  y={0}
                  width={SVG_WIDTH}
                  height={SVG_HEIGHT}
                  style={{ originX: 0, originY: 0 }}
                  initial={reducedMotion ? { scaleX: 1 } : { scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={
                    reducedMotion
                      ? { duration: 0 }
                      : { duration: 0.65, ease: [0.22, 1, 0.36, 1] }
                  }
                />
              </clipPath>
            </defs>

            {gridLines.map((lineY, idx) => (
              <line
                key={lineY}
                x1={PAD_X}
                x2={SVG_WIDTH - PAD_X}
                y1={lineY}
                y2={lineY}
                stroke="currentColor"
                strokeDasharray={idx === 2 ? undefined : "3 4"}
                className={idx === 2 ? "text-line-strong" : "text-line"}
                vectorEffect="non-scaling-stroke"
              />
            ))}

            <g clipPath={reducedMotion ? undefined : `url(#${clipId})`}>
              {areaPath ? (
                <path d={areaPath} fill={`url(#${gradientId})`} />
              ) : null}
              {linePath ? (
                <path
                  d={linePath}
                  fill="none"
                  stroke="currentColor"
                  className="text-primary-text"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  vectorEffect="non-scaling-stroke"
                />
              ) : null}
            </g>
          </svg>

          {activeCoord ? (
            <>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute w-px -translate-x-1/2 bg-muted-foreground/55"
                style={{
                  left: `${(activeCoord.x / SVG_WIDTH) * 100}%`,
                  top: `${(PAD_TOP / SVG_HEIGHT) * 100}%`,
                  bottom: `${(PAD_BOTTOM / SVG_HEIGHT) * 100}%`,
                }}
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute size-3 -translate-x-1/2 -translate-y-1/2 rounded-xs border-2 border-surface-solid bg-primary shadow-[0_0_0_4px_color-mix(in_srgb,var(--theme-accent)_22%,transparent)]"
                style={{
                  left: `${(activeCoord.x / SVG_WIDTH) * 100}%`,
                  top: `${(activeCoord.y / SVG_HEIGHT) * 100}%`,
                }}
              />
            </>
          ) : null}
        </div>

        {/* Bottom X-Axis Labels */}
        <span aria-hidden="true" />
        <div
          aria-hidden="true"
          className="flex items-center justify-between font-mono text-[10.5px] text-muted-foreground tabular-nums"
        >
          {series
            .filter((_, idx) => idx % labelStep === 0 || idx === last)
            .slice(0, 6)
            .map((bucket) => (
              <span key={bucket.key}>{bucket.label}</span>
            ))}
        </div>
      </div>
    </div>
  );
}
