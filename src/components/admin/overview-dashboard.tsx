"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowUpRight, BarChart3, Clock, Table2 } from "lucide-react";
import { TrafficAreaChart } from "@/components/admin/traffic-area-chart";
import {
  AdminFrostedCard,
  AdminWorkspaceHeader,
} from "@/components/admin/admin-ui";
import { useAdminWorkspace } from "@/components/admin/admin-workspace-context";
import type { TrafficRange } from "@/lib/admin-analytics";
import type { AdminOverviewPayload } from "@/lib/admin-data";
import { cn } from "@/lib/utils";

const RANGE_OPTIONS: Array<{ value: TrafficRange; label: string }> = [
  { value: "24h", label: "24 hours" },
  { value: "7d", label: "7 days" },
  { value: "30d", label: "30 days" },
];

const SHORT_TIMESTAMP_FMT = new Intl.DateTimeFormat("en-US", {
  timeZone: "Asia/Dhaka",
  month: "short",
  day: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

export function OverviewDashboard({
  initialData,
}: {
  initialData: AdminOverviewPayload;
}) {
  const { revision, notify } = useAdminWorkspace();
  const [data, setData] = React.useState(initialData);
  const [range, setRange] = React.useState<TrafficRange>(initialData.range);
  const [viewMode, setViewMode] = React.useState<"chart" | "table">("chart");
  const [loadingRange, setLoadingRange] = React.useState(false);

  async function handleSelectRange(nextRange: TrafficRange) {
    if (nextRange === range && !loadingRange) return;
    setRange(nextRange);
    setLoadingRange(true);
    try {
      const response = await fetch(`/api/admin/overview?range=${nextRange}`);
      if (!response.ok) {
        notify("error", "Unable to load traffic window.");
        return;
      }
      const nextPayload = (await response.json()) as AdminOverviewPayload;
      setData(nextPayload);
    } catch {
      notify("error", "Network error loading overview analytics.");
    } finally {
      setLoadingRange(false);
    }
  }

  return (
    <div>
      <AdminWorkspaceHeader
        eyebrow="CONTROL PLANE · OVERVIEW"
        title="Portfolio Operations & Traffic"
        description="First-party cookie-free PageView metrics, publication health, and recent audit activity."
        actions={
          <>
            <div
              role="group"
              aria-label="Analytics timeframe"
              className="inline-flex rounded-sm border border-border-subtle bg-surface p-0.5"
            >
              {RANGE_OPTIONS.map((opt) => {
                const active = range === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    disabled={loadingRange}
                    onClick={() => void handleSelectRange(opt.value)}
                    aria-pressed={active}
                    className={cn(
                      "rounded-sm px-2.5 py-1 font-mono text-xs transition-colors",
                      active
                        ? "bg-accent-soft text-text-primary"
                        : "text-text-secondary hover:text-text-primary"
                    )}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-sm border border-border-subtle bg-surface px-3 py-1.5 font-mono text-xs text-text-primary transition-colors hover:border-border-strong hover:bg-surface-hover"
            >
              <span>Live site</span>
              <ArrowUpRight className="size-3.5 text-accent" />
            </a>
          </>
        }
      />

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <AdminFrostedCard>
          <div className="font-mono text-[10px] tracking-[0.14em] text-text-muted uppercase">
            Page Views ({range})
          </div>
          <div className="mt-2 text-3xl font-bold tracking-tight text-text-primary tabular-nums">
            {data.totalViews}
          </div>
          <div className="mt-1 font-mono text-xs text-text-secondary tabular-nums">
            {data.hitsToday} recorded today
          </div>
        </AdminFrostedCard>

        <AdminFrostedCard>
          <div className="font-mono text-[10px] tracking-[0.14em] text-text-muted uppercase">
            Unique Paths ({range})
          </div>
          <div className="mt-2 text-3xl font-bold tracking-tight text-text-primary tabular-nums">
            {data.uniquePaths}
          </div>
          <div className="mt-1 font-mono text-xs text-text-secondary">
            Zero cookies · zero IPs
          </div>
        </AdminFrostedCard>

        <AdminFrostedCard>
          <div className="font-mono text-[10px] tracking-[0.14em] text-text-muted uppercase">
            Published Projects
          </div>
          <div className="mt-2 text-3xl font-bold tracking-tight text-text-primary tabular-nums">
            {data.publishedProjects}
          </div>
          <Link
            href="/admin/projects"
            className="mt-1 inline-flex items-center gap-1 font-mono text-xs text-accent hover:underline"
          >
            <span>Manage builds</span>
            <ArrowUpRight className="size-3" />
          </Link>
        </AdminFrostedCard>

        <AdminFrostedCard>
          <div className="font-mono text-[10px] tracking-[0.14em] text-text-muted uppercase">
            Draft Status
          </div>
          <div className="mt-2 flex items-center gap-2 text-2xl font-bold tracking-tight text-text-primary">
            <span
              className={cn(
                "size-2.5 rounded-full",
                revision.hasUnpublished ? "bg-amber-500" : "bg-emerald-500"
              )}
            />
            <span>{revision.hasUnpublished ? "Pending publish" : "Synced"}</span>
          </div>
          <Link
            href="/admin/changes"
            className="mt-1 inline-flex items-center gap-1 font-mono text-xs text-text-secondary hover:text-accent"
          >
            <span>
              Draft r{revision.draftRevision} · Live r{revision.liveRevision}
            </span>
          </Link>
        </AdminFrostedCard>
      </div>

      {/* Main 2-Column Analytics & Activity Grid */}
      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Left: SVG Area Chart with Chart / Table Toggle */}
        <AdminFrostedCard className="lg:col-span-8">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle pb-3">
            <div>
              <h2 className="text-sm font-semibold tracking-tight text-text-primary">
                Traffic Over Time
              </h2>
              <p className="font-mono text-[11px] text-text-muted">
                First-party PageView events ({range})
              </p>
            </div>

            <div
              role="group"
              aria-label="Traffic visualization view"
              className="inline-flex rounded-sm border border-border-subtle bg-subtle p-0.5"
            >
              <button
                type="button"
                onClick={() => setViewMode("chart")}
                aria-pressed={viewMode === "chart"}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-sm px-2.5 py-1 font-mono text-xs transition-colors",
                  viewMode === "chart"
                    ? "bg-surface text-text-primary shadow-xs"
                    : "text-text-secondary hover:text-text-primary"
                )}
              >
                <BarChart3 className="size-3.5 text-accent" />
                <span>Chart</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode("table")}
                aria-pressed={viewMode === "table"}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-sm px-2.5 py-1 font-mono text-xs transition-colors",
                  viewMode === "table"
                    ? "bg-surface text-text-primary shadow-xs"
                    : "text-text-secondary hover:text-text-primary"
                )}
              >
                <Table2 className="size-3.5 text-accent" />
                <span>Table</span>
              </button>
            </div>
          </div>

          <TrafficAreaChart series={data.series} viewMode={viewMode} />
        </AdminFrostedCard>

        {/* Right: Top Routes + Recent Activity */}
        <div className="space-y-4 lg:col-span-4">
          <AdminFrostedCard>
            <h2 className="border-b border-border-subtle pb-3 text-sm font-semibold tracking-tight text-text-primary">
              Top Routes ({range})
            </h2>

            {data.topRoutes.length === 0 ? (
              <p className="py-6 text-center font-mono text-xs text-text-muted">
                No route hits recorded yet.
              </p>
            ) : (
              <div className="mt-3.5 space-y-3">
                {data.topRoutes.map((route) => (
                  <div key={route.path} className="space-y-1">
                    <div className="flex items-center justify-between gap-2 font-mono text-xs">
                      <span className="truncate text-text-primary">
                        {route.path}
                      </span>
                      <span className="shrink-0 text-text-muted tabular-nums">
                        {route.views} ({route.sharePct}%)
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-sm bg-subtle">
                      <div
                        className="h-full rounded-sm bg-accent"
                        style={{ width: `${Math.max(4, route.sharePct)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </AdminFrostedCard>

          <AdminFrostedCard>
            <div className="flex items-center justify-between border-b border-border-subtle pb-3">
              <h2 className="text-sm font-semibold tracking-tight text-text-primary">
                Recent Activity
              </h2>
              <Link
                href="/admin/activity"
                className="font-mono text-[11px] text-accent hover:underline"
              >
                View all
              </Link>
            </div>

            {data.recentActivity.length === 0 ? (
              <p className="py-6 text-center font-mono text-xs text-text-muted">
                No audit entries logged yet.
              </p>
            ) : (
              <div className="mt-3 space-y-2.5">
                {data.recentActivity.slice(0, 5).map((entry) => (
                  <div
                    key={entry.id}
                    className="border-b border-border-subtle pb-2.5 last:border-b-0 last:pb-0"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-sm border border-border-subtle bg-subtle px-1.5 py-0.5 font-mono text-[10px] text-text-primary">
                        {entry.action}
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono text-[10px] text-text-muted tabular-nums">
                        <Clock className="size-3" />
                        <span>
                          {SHORT_TIMESTAMP_FMT.format(new Date(entry.createdAt))}
                        </span>
                      </span>
                    </div>
                    <div className="mt-1 text-xs font-medium text-text-primary">
                      {entry.target}
                    </div>
                    <div className="mt-0.5 line-clamp-2 text-[11px] text-text-secondary">
                      {entry.summary}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </AdminFrostedCard>
        </div>
      </div>
    </div>
  );
}
