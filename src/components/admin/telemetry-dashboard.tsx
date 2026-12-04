"use client";

import * as React from "react";
import {
  Activity,
  Cpu,
  Database,
  GitBranch,
  Globe,
  HardDrive,
  Laptop,
  Loader2,
  RefreshCw,
  Route,
  Server,
  Smartphone,
  UploadCloud,
} from "lucide-react";
import {
  formatAdminBytes,
  formatAdminRelativeTime,
  formatAdminTimestamp,
} from "@/components/admin/admin-formatters";
import {
  AdminChartViewSwitch,
  AdminRangeSwitch,
  AdminRankedBarList,
} from "@/components/admin/admin-segmented-controls";
import {
  AdminFrostedCard,
  AdminNestedWell,
  AdminWorkspaceHeader,
} from "@/components/admin/admin-ui";
import { AnimatedNumber } from "@/components/ui/animated-number";
import { useAdminWorkspace } from "@/components/admin/admin-workspace-context";
import { TechBrandIcon } from "@/components/chrome/chrome-icons";
import { TrafficAreaChart } from "@/components/admin/traffic-area-chart";
import { useLocale } from "@/components/providers/locale-provider";
import type { TrafficRange } from "@/lib/admin-analytics";
import type { AdminTelemetryPayload } from "@/lib/admin-data";
import { adminFetch } from "@/lib/admin-fetch";
import { cn } from "@/lib/utils";

function formatRuntimeUptime(seconds: number, locale: "en" | "bn"): string {
  const days = Math.floor(seconds / 86_400);
  const hours = Math.floor((seconds % 86_400) / 3_600);
  const minutes = Math.floor((seconds % 3_600) / 60);
  const format = new Intl.NumberFormat(locale === "bn" ? "bn-BD" : "en-US");
  return `${format.format(days)}d ${format.format(hours)}h ${format.format(minutes)}m`;
}

export function TelemetryDashboard({
  initialData,
}: {
  initialData: AdminTelemetryPayload;
}) {
  const { notify } = useAdminWorkspace();
  const { locale, messages } = useLocale();
  const numberLocale = locale === "bn" ? "bn-BD" : "en-US";
  const text = messages.admin.systemAnalytics;
  const [data, setData] = React.useState(initialData);
  const [range, setRange] = React.useState<TrafficRange>(initialData.range);
  const [viewMode, setViewMode] = React.useState<"chart" | "table">("chart");
  const [loading, setLoading] = React.useState(false);
  const [syncingGithub, setSyncingGithub] = React.useState(false);

  async function handleSyncGitHub() {
    setSyncingGithub(true);
    try {
      const result = await adminFetch<{
        synced: boolean;
        snapshot: AdminTelemetryPayload["github"];
      }>("/api/admin/github/sync", {
        method: "POST",
        timeoutMs: 35_000,
      });
      if (!result.ok) {
        notify(
          "error",
          result.status === 503
            ? messages.github.syncError
            : result.error || messages.github.syncError
        );
        return;
      }
      setData((prev) => ({ ...prev, github: result.data.snapshot }));
      if (result.data.snapshot.status === "live") {
        notify("success", messages.github.syncSuccess);
      } else if (result.data.snapshot.status === "cached_fallback") {
        const syncedAt = result.data.snapshot.lastSyncedAt
          ? new Intl.DateTimeFormat(locale === "bn" ? "bn-BD" : "en-US", {
              timeZone: "Asia/Dhaka",
              dateStyle: "medium",
              timeStyle: "medium",
            }).format(new Date(result.data.snapshot.lastSyncedAt)) + " GMT+6"
          : messages.github.statusCachedFallback;
        const reason = messages.github.fallbackReasons[
          result.data.snapshot.fallbackReason ?? "unavailable"
        ];
        notify(
          "info",
          messages.github.syncFallback
            .replace("{reason}", reason)
            .replace("{time}", syncedAt)
        );
      } else {
        notify("error", messages.github.syncError);
      }
    } catch {
      notify("error", messages.github.syncError);
    } finally {
      setSyncingGithub(false);
    }
  }

  async function handleRangeChange(nextRange: TrafficRange) {
    setRange(nextRange);
    setLoading(true);
    try {
      const result = await adminFetch<AdminTelemetryPayload>(
        `/api/admin/telemetry?range=${nextRange}`
      );
      if (!result.ok) {
        notify("error", result.error);
        return;
      }
      setData(result.data);
    } catch {
      notify("error", text.loadError);
    } finally {
      setLoading(false);
    }
  }

  const desktopRow = data.devices.find((d) => d.device === "desktop");
  const mobileRow = data.devices.find((d) => d.device === "mobile");

  return (
    <div className="space-y-6">
      <AdminWorkspaceHeader
        eyebrow={text.eyebrow}
        title={text.title}
        description={text.description}
        actions={
          <div className="flex min-w-0 items-center gap-2">
            {loading ? (
              <Loader2
                aria-label={text.loading}
                className="size-4 animate-spin text-primary-text"
              />
            ) : null}
            <AdminRangeSwitch
              range={range}
              loading={loading}
              layoutId="telemetry-range"
              ariaLabel={text.rangeLabel}
              labels={{ "24h": text.range24h, "7d": text.range7d, "30d": text.range30d }}
              onSelectRange={(r) => void handleRangeChange(r)}
            />
          </div>
        }
      />

      {/* Unified 4-KPI Bar: Traffic + Device Split + Postgres + R2 */}
      <section
        aria-label={text.summary}
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <AdminFrostedCard className="p-4 sm:p-5">
          <div className="text-xs font-medium text-muted-foreground">
            {text.pageViews.replace("{range}", range)}
          </div>
          <div className="mt-2 text-[28px] leading-none font-semibold tracking-[-0.03em] text-foreground tabular-nums">
            <AnimatedNumber value={data.totalViews} locale={numberLocale} />
          </div>
          <div className="mt-2 font-mono text-[11.5px] text-ink-soft tabular-nums">
            {text.hitsAndPaths.replace("{hits}", String(data.hitsToday)).replace("{paths}", String(data.uniquePaths))}
          </div>
        </AdminFrostedCard>

        <AdminFrostedCard className="p-4 sm:p-5">
          <div className="text-xs font-medium text-muted-foreground">
            {text.deviceSplit}
          </div>
          <div className="mt-2 flex items-baseline gap-2 text-[26px] leading-none font-semibold tracking-[-0.03em] text-foreground tabular-nums">
            <span><AnimatedNumber value={desktopRow?.sharePct ?? 0} locale={numberLocale} suffix="%" /></span>
            <span className="text-base font-normal text-muted-foreground">/</span>
            <span><AnimatedNumber value={mobileRow?.sharePct ?? 0} locale={numberLocale} suffix="%" /></span>
          </div>
          <div className="mt-2 flex items-center gap-3 font-mono text-[11.5px] text-ink-soft tabular-nums">
            <span className="inline-flex items-center gap-1">
              <Laptop className="size-3 text-primary-text" />
              <AnimatedNumber value={desktopRow?.views ?? 0} locale={numberLocale} />
            </span>
            <span className="inline-flex items-center gap-1">
              <Smartphone className="size-3 text-primary-text" />
              <AnimatedNumber value={mobileRow?.views ?? 0} locale={numberLocale} />
            </span>
          </div>
        </AdminFrostedCard>

        <AdminFrostedCard className="p-4 sm:p-5">
          <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <TechBrandIcon name="PostgreSQL" size={14} />
            <span>{text.databaseLatency}</span>
          </div>
          <div className="mt-2 text-[28px] leading-none font-semibold tracking-[-0.03em] text-foreground tabular-nums">
            <AnimatedNumber
              value={data.databaseStats.latencyMs}
              locale={numberLocale}
              suffix=" ms"
            />
          </div>
          <div className="mt-2 font-mono text-[11.5px] text-ink-soft tabular-nums">
            {text.totalRecords.replace("{rows}", String(data.databaseStats.totalRows)).replace("{tables}", "13")}
          </div>
        </AdminFrostedCard>

        <AdminFrostedCard className="p-4 sm:p-5">
          <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <TechBrandIcon name="Cloudflare R2" size={14} />
            <span>{text.storage}</span>
          </div>
          <div className="mt-2 text-[28px] leading-none font-semibold tracking-[-0.03em] text-foreground tabular-nums">
            <AnimatedNumber
              value={formatAdminBytes(data.mediaStats.totalBytes)}
              locale={numberLocale}
            />
          </div>
          <div className="mt-2 font-mono text-[11.5px] text-ink-soft tabular-nums">
            {text.objectsStatus.replace("{objects}", String(data.mediaStats.totalObjects)).replace("{status}", data.mediaStats.configured ? text.r2Active : text.unconfigured)}
          </div>
        </AdminFrostedCard>
      </section>

      <AdminFrostedCard className="p-4 sm:p-5">
        <div className="flex items-center gap-2 border-b border-line pb-3">
          <Cpu className="size-4 text-primary-text" aria-hidden="true" />
          <h2 className="text-[15px] font-semibold text-foreground">
            {text.cpuTitle}
          </h2>
        </div>
        <dl className="m-0 mt-4 grid grid-cols-1 gap-3 text-xs sm:grid-cols-2 xl:grid-cols-4">
          <div className="min-w-0">
            <dt className="text-muted-foreground">{text.cpuModel}</dt>
            <dd
              className="m-0 mt-1 truncate font-mono text-foreground"
              title={data.runtimeHealth.cpuModel}
            >
              {data.runtimeHealth.cpuModel}
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">{text.logicalCores}</dt>
            <dd className="m-0 mt-1 font-mono text-foreground">
              {data.runtimeHealth.logicalCores}
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">
              {data.runtimeHealth.cpuLoadSource === "windows-sample"
                ? text.cpuSampleWindows
                : text.cpuLoadAvg}
            </dt>
            <dd className="m-0 mt-1 font-mono text-foreground">
              {data.runtimeHealth.cpuLoadPercent}%
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">{text.loadAverages}</dt>
            <dd className="m-0 mt-1 font-mono text-foreground">
              {data.runtimeHealth.loadAverages.join(" / ")}
            </dd>
          </div>
          <div className="min-w-0">
            <dt className="text-muted-foreground">{text.processMemory}</dt>
            <dd className="m-0 mt-1 break-words font-mono text-foreground">
              {text.rss} {formatAdminBytes(data.runtimeHealth.processRssBytes)} · {text.heap} {formatAdminBytes(data.runtimeHealth.heapUsedBytes)} / {formatAdminBytes(data.runtimeHealth.heapTotalBytes)}
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">{text.hostRam}</dt>
            <dd className="m-0 mt-1 font-mono text-foreground">
              {formatAdminBytes(data.runtimeHealth.hostFreeMemoryBytes)} / {formatAdminBytes(data.runtimeHealth.hostTotalMemoryBytes)}
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">{text.uptime}</dt>
            <dd className="m-0 mt-1 font-mono text-foreground">
              {formatRuntimeUptime(data.runtimeHealth.uptimeSeconds, locale)}
            </dd>
          </div>
          <div className="min-w-0">
            <dt className="text-muted-foreground">{text.platform}</dt>
            <dd className="m-0 mt-1 truncate font-mono text-foreground">
              {data.runtimeHealth.platform} / {data.runtimeHealth.architecture} · {data.runtimeHealth.nodeVersion}
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">{text.databasePing}</dt>
            <dd className="m-0 mt-1 font-mono text-foreground">
              {data.databaseStats.latencyMs} ms
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">{text.r2Readiness}</dt>
            <dd className="m-0 mt-1 font-mono text-foreground">
              {data.mediaStats.configured ? text.active : text.unconfigured}
            </dd>
          </div>
        </dl>
      </AdminFrostedCard>

      {/* Main Traffic Chart + Top Routes Table & Referrers */}
      <AdminFrostedCard>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3.5">
          <div>
            <h2 className="text-[16px] font-semibold tracking-[-0.015em] text-foreground">
              {text.requestTraffic}
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {range === "24h"
                ? text.hourlyBuckets
                : text.dailyBuckets.replace("{range}", range)}
            </p>
          </div>

          <AdminChartViewSwitch
            viewMode={viewMode}
            layoutId="telemetry-chart-mode"
            onChange={setViewMode}
            labels={{ chart: text.chart, table: text.table }}
            ariaLabel={text.chartView}
          />
        </div>

        <TrafficAreaChart
          series={data.series}
          viewMode={viewMode}
          labels={{
            bucket: text.bucket,
            views: text.pageViewsTable,
            share: text.relativeShare,
            noTraffic: text.noTraffic,
            privacyNote: text.privacyMeasure,
            chartAria: text.trafficChartAria,
          }}
        />
      </AdminFrostedCard>

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
        <AdminFrostedCard className="lg:col-span-7">
          <div className="mb-3.5 flex items-center justify-between border-b border-line pb-3">
            <div className="flex items-center gap-2">
              <Route className="size-4 text-primary-text" />
              <h2 className="min-w-0 break-words text-[15px] font-semibold text-foreground">
                {text.topRoutes.replace("{range}", range)}
              </h2>
            </div>
            <span className="font-mono text-[11px] text-muted-foreground">
              {text.privacyMeasure}
            </span>
          </div>

          {data.topRoutes.length === 0 ? (
            <p className="py-8 text-center font-mono text-xs text-muted-foreground">
              {text.noRouteHits}
            </p>
          ) : (
            <div className="overflow-x-auto rounded-sm border border-line bg-(--cms-well)">
              <table className="w-full border-collapse text-left text-xs tabular-nums">
                <thead className="border-b border-line bg-surface-solid font-mono text-[10.5px] uppercase text-muted-foreground">
                  <tr>
                    <th scope="col" className="px-3.5 py-2.5 font-medium">
                      {text.route}
                    </th>
                    <th
                      scope="col"
                      className="px-3.5 py-2.5 text-right font-medium"
                    >
                      {text.views}
                    </th>
                    <th
                      scope="col"
                      className="px-3.5 py-2.5 text-right font-medium"
                    >
                      {text.share}
                    </th>
                    <th scope="col" className="w-32 px-3.5 py-2.5 font-medium">
                      {text.weight}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {data.topRoutes.map((route) => {
                    const maxViews = Math.max(
                      1,
                      ...data.topRoutes.map((r) => r.views)
                    );
                    const ratio = Math.max(0.04, route.views / maxViews);
                    return (
                      <tr
                        key={route.path}
                        className="transition-colors hover:bg-[color-mix(in_srgb,var(--theme-ink)_3%,transparent)]"
                      >
                        <th
                          scope="row"
                          className="px-3.5 py-2 font-mono font-medium text-foreground"
                        >
                          {route.path}
                        </th>
                        <td className="px-3.5 py-2 text-right font-mono text-foreground">
                          {route.views}
                        </td>
                        <td className="px-3.5 py-2 text-right font-mono text-muted-foreground">
                          {route.sharePct}%
                        </td>
                        <td className="px-3.5 py-2">
                          <span aria-hidden="true" className="cms-bar-track">
                            <span
                              className="cms-bar-fill"
                              style={{ "--cms-bar": ratio } as React.CSSProperties}
                            />
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </AdminFrostedCard>

        <div className="space-y-4 lg:col-span-5">
          <AdminFrostedCard className="p-4 sm:p-5">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <div className="flex items-center gap-2">
                <Globe className="size-4 text-primary-text" />
                <h2 className="text-[15px] font-semibold text-foreground">
                  {text.referrerHosts}
                </h2>
              </div>
              <span className="font-mono text-[11px] text-muted-foreground">
                {text.hostOnly}
              </span>
            </div>

            <AdminRankedBarList
              rows={data.referrers.map((r) => ({
                key: r.host,
                label: r.host,
                count: r.views,
                sharePct: r.sharePct,
              }))}
              emptyLabel={text.noReferrers}
            />
          </AdminFrostedCard>

          <AdminFrostedCard className="p-4 sm:p-5">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <div className="flex items-center gap-2">
                <Server className="size-4 text-primary-text" />
                <TechBrandIcon name="Vercel" size={15} />
                <h2 className="text-[15px] font-semibold text-foreground">
                  {text.runtimeReleases}
                </h2>
              </div>
              <span className="rounded-xs border border-line bg-(--cms-well) px-2 py-0.5 font-mono text-[10.5px] text-foreground">
                {text.liveRevision.replace("{revision}", String(data.runtime.liveRevision))}
              </span>
            </div>

            <dl className="m-0 mt-3 grid grid-cols-2 gap-x-3 gap-y-2.5 border-b border-line pb-3 text-xs">
              <div>
                <dt className="text-[11px] text-muted-foreground">{text.environment}</dt>
                <dd className="m-0 mt-0.5 font-mono font-medium text-foreground">
                  {data.runtime.environment}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] text-muted-foreground">{text.region}</dt>
                <dd className="m-0 mt-0.5 font-mono font-medium text-foreground">
                  {data.runtime.region}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] text-muted-foreground">{text.nodeRuntime}</dt>
                <dd className="m-0 mt-0.5 font-mono font-medium text-foreground">
                  {data.runtime.nodeVersion}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] text-muted-foreground">{text.canonicalHost}</dt>
                <dd className="m-0 mt-0.5 truncate font-mono font-medium text-foreground">
                  {data.runtime.canonicalOrigin.replace(/^https?:\/\//i, "")}
                </dd>
              </div>
            </dl>

            <div className="mt-3 space-y-2">
              <div className="flex items-center gap-1.5 font-mono text-[10.5px] uppercase text-muted-foreground">
                <UploadCloud className="size-3.5 text-primary-text" />
                <span>{text.recentPublishes}</span>
              </div>

              {data.recentPublishes.length === 0 ? (
                <p className="text-xs text-muted-foreground">
                  {text.noPublishOperations}
                </p>
              ) : (
                <ul className="m-0 grid list-none gap-2 p-0">
                  {data.recentPublishes.map((pub) => (
                    <li
                      key={pub.id}
                      className="flex items-start justify-between gap-2 text-xs"
                    >
                      <span
                        title={pub.target}
                        className="min-w-0 flex-1 text-foreground wrap-anywhere"
                      >
                        {pub.target}
                      </span>
                      <span className="shrink-0 font-mono text-[10.5px] whitespace-nowrap text-muted-foreground tabular-nums">
                        {formatAdminRelativeTime(pub.createdAt, locale)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </AdminFrostedCard>
        </div>
      </div>

      {/* Bottom 3-Card System Band: Postgres Tables / R2 Storage / Activity Log */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <AdminFrostedCard className="p-5">
          <div className="flex items-center justify-between gap-2 border-b border-line pb-3.5">
            <div className="flex items-center gap-2">
              <Database className="size-4 text-primary-text" />
              <h2 className="text-[15px] font-semibold text-foreground">
                {text.databaseTables}
              </h2>
            </div>
            <span className="rounded-xs border border-success/25 bg-success/10 px-2 py-0.5 font-mono text-[11px] text-success tabular-nums">
              {data.databaseStats.latencyMs} ms
            </span>
          </div>

          <AdminNestedWell className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 p-3 font-mono text-[11.5px]">
            {(
              [
                [text.projects, data.databaseStats.tables.projects],
                [text.experiences, data.databaseStats.tables.experiences],
                [text.skillTracks, data.databaseStats.tables.skillTracks],
                [text.capabilities, data.databaseStats.tables.capabilities],
                [text.certificates, data.databaseStats.tables.certificates],
                [text.chapters, data.databaseStats.tables.storyChapters],
                [text.nowItems, data.databaseStats.tables.nowEntries],
                [text.links, data.databaseStats.tables.profileLinks],
                [text.fieldNotes, data.databaseStats.tables.fieldNotes],
                [text.videos, data.databaseStats.tables.videos],
                [text.media, data.databaseStats.tables.mediaAssets],
                [text.pageViewsTable, data.databaseStats.tables.pageViews],
                [text.auditLogs, data.databaseStats.tables.activityLogs],
              ] as const
            ).map(([label, value]) => (
              <div
                key={label}
                className="flex min-w-0 items-center justify-between gap-2"
              >
                <span className="text-muted-foreground wrap-anywhere">{label}</span>
                <span className="shrink-0 font-medium text-foreground tabular-nums">
                  {value}
                </span>
              </div>
            ))}
          </AdminNestedWell>
        </AdminFrostedCard>

        <AdminFrostedCard className="flex flex-col justify-between p-5">
          <div>
            <div className="flex items-center justify-between gap-2 border-b border-line pb-3.5">
              <div className="flex items-center gap-2">
                <HardDrive className="size-4 text-primary-text" />
                <TechBrandIcon name="Cloudflare R2" size={15} />
                <h2 className="text-[15px] font-semibold text-foreground">
                  Cloudflare R2
                </h2>
              </div>
              <span
                className={cn(
                  "rounded-xs border px-2 py-0.5 font-mono text-[11px]",
                  data.mediaStats.configured
                    ? "border-success/25 bg-success/10 text-success"
                    : "border-destructive/30 bg-destructive/10 text-destructive"
                )}
              >
                {data.mediaStats.configured ? text.active : text.unconfigured}
              </span>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <AdminNestedWell className="p-3">
                <div className="text-[11px] text-muted-foreground">{text.objects}</div>
                <div className="mt-1 font-mono text-xl font-semibold text-foreground tabular-nums">
                  {data.mediaStats.totalObjects}
                </div>
              </AdminNestedWell>
              <AdminNestedWell className="p-3">
                <div className="text-[11px] text-muted-foreground">
                  {text.storedSize}
                </div>
                <div className="mt-1 font-mono text-xl font-semibold text-foreground tabular-nums">
                  {formatAdminBytes(data.mediaStats.totalBytes)}
                </div>
              </AdminNestedWell>
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
              <span>{text.latestUpload}</span>
              <span className="font-mono text-[11.5px] text-foreground tabular-nums">
                {data.mediaStats.latestUploadAt
                  ? formatAdminTimestamp(new Date(data.mediaStats.latestUploadAt), locale)
                  : text.noneYet}
              </span>
            </div>
          </div>
        </AdminFrostedCard>

        <AdminFrostedCard className="p-5">
          <div className="flex items-center justify-between gap-2 border-b border-line pb-3.5">
            <div className="flex items-center gap-2">
              <Activity className="size-4 text-primary-text" />
              <h2 className="text-[15px] font-semibold text-foreground">
                {text.recentAuditStream}
              </h2>
            </div>
          </div>

          {data.recentActivity.length === 0 ? (
            <p className="py-8 text-center font-mono text-xs text-muted-foreground">
              {text.noAuditRuns}
            </p>
          ) : (
            <ul className="m-0 mt-3 grid list-none gap-2.5 p-0">
              {data.recentActivity.map((entry) => (
                <li
                  key={entry.id}
                  className="flex items-start justify-between gap-3 border-b border-line pb-2.5 last:border-b-0 last:pb-0"
                >
                  <div className="min-w-0 flex-1">
                    <div className="line-clamp-2 text-xs font-medium leading-snug text-foreground wrap-anywhere">
                      {entry.target}
                    </div>
                    <div className="mt-0.5 font-mono text-[10.5px] text-muted-foreground wrap-anywhere">
                      {messages.admin.activity.actionLabels[entry.action as keyof typeof messages.admin.activity.actionLabels] ?? entry.action.replaceAll("_", " ")}
                    </div>
                  </div>
                  <span className="shrink-0 font-mono text-[10.5px] whitespace-nowrap text-muted-foreground tabular-nums">
                    {formatAdminRelativeTime(entry.createdAt, locale)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </AdminFrostedCard>
      </div>

      {/* GitHub Live Sync Telemetry Band */}
      <AdminFrostedCard className="p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3.5">
          <div className="flex items-center gap-2">
            <GitBranch className="size-4 text-primary-text" />
            <div>
              <h2 className="text-[15px] font-semibold text-foreground">
                {messages.github.pulseTitle} (@{data.github.login})
              </h2>
              <p className="text-xs text-muted-foreground">
                {messages.github.privateProtectedNote}
              </p>
            </div>
          </div>

          <div className="flex min-w-0 max-w-full flex-wrap items-center gap-2.5">
            <span
              className={cn(
                "rounded-xs border px-2 py-0.5 font-mono text-[11px]",
                data.github.status === "live"
                  ? "border-success/25 bg-success/10 text-success"
                  : "border-line bg-(--cms-well) text-muted-foreground"
              )}
            >
              {data.github.status === "live"
                ? messages.github.statusLive
                : data.github.status === "cached_fallback"
                  ? messages.github.statusCachedFallback
                  : messages.github.statusUnavailable}
            </span>

            {data.github.status !== "unavailable" && data.github.lastSyncedAt ? (
              <span className="min-w-0 max-w-full text-right font-mono text-[10.5px] text-muted-foreground tabular-nums [overflow-wrap:anywhere]">
                {messages.github.lastSynced}: {new Intl.DateTimeFormat(
                  locale === "bn" ? "bn-BD" : "en-US",
                  {
                    timeZone: "Asia/Dhaka",
                    dateStyle: "medium",
                    timeStyle: "medium",
                  }
                ).format(new Date(data.github.lastSyncedAt))} GMT+6
              </span>
            ) : null}

            <button
              type="button"
              onClick={() => void handleSyncGitHub()}
              disabled={syncingGithub}
              className="inline-flex h-10 min-h-10 cursor-pointer items-center gap-1.5 rounded-xs border border-line-strong bg-surface-raised px-3 font-mono text-[11.5px] font-medium text-foreground transition-colors hover:border-primary-text/50 hover:text-primary-text disabled:cursor-not-allowed disabled:opacity-60 sm:h-8 sm:min-h-8"
            >
              {syncingGithub ? (
                <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <RefreshCw className="size-3.5" aria-hidden="true" />
              )}
              <span>
                {syncingGithub
                  ? messages.github.syncing
                  : messages.github.syncNow}
              </span>
            </button>
          </div>
        </div>

        <div className="mt-4 grid min-w-0 grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="grid min-w-0 grid-cols-3 gap-3 lg:col-span-5">
            <AdminNestedWell className="p-3">
              <div className="text-[11px] text-muted-foreground">
                {messages.github.publicRepos}
              </div>
              <div className="mt-1 font-mono text-xl font-semibold text-foreground tabular-nums">
                <AnimatedNumber value={data.github.publicRepos} locale={numberLocale} />
              </div>
            </AdminNestedWell>
            <AdminNestedWell className="p-3">
              <div className="text-[11px] text-muted-foreground">
                {messages.github.followers}
              </div>
              <div className="mt-1 font-mono text-xl font-semibold text-foreground tabular-nums">
                <AnimatedNumber value={data.github.followers} locale={numberLocale} />
              </div>
            </AdminNestedWell>
            <AdminNestedWell className="p-3">
              <div className="text-[11px] text-muted-foreground">
                {messages.github.following}
              </div>
              <div className="mt-1 font-mono text-xl font-semibold text-foreground tabular-nums">
                <AnimatedNumber value={data.github.following} locale={numberLocale} />
              </div>
            </AdminNestedWell>
          </div>

          <AdminNestedWell className="min-w-0 overflow-hidden p-3 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted-foreground">
              <span>{messages.github.activityTitle}</span>
              <span className="min-w-0 max-w-full text-right font-mono tabular-nums [overflow-wrap:anywhere]">
                {messages.github.lastSynced}:{" "}
                {formatAdminTimestamp(new Date(data.github.fetchedAt), locale)}
              </span>
            </div>

            {data.github.recentEvents.length === 0 ? (
              <p className="mt-2 font-mono text-xs text-muted-foreground">
                {messages.github.noPublicEvents}
              </p>
            ) : (
              <ul className="m-0 mt-2 grid min-w-0 list-none gap-1.5 p-0 text-xs">
                {data.github.recentEvents.slice(0, 3).map((ev) => (
                  <li
                    key={ev.id}
                    className="flex min-w-0 items-start justify-between gap-2 font-mono"
                  >
                    <span className="min-w-0 flex-1 truncate text-foreground">
                      {ev.type} · {ev.repoName}
                    </span>
                    <span className="shrink-0 whitespace-nowrap text-[10.5px] text-muted-foreground tabular-nums">
                      {formatAdminRelativeTime(ev.createdAt, locale)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </AdminNestedWell>
        </div>
      </AdminFrostedCard>
    </div>
  );
}
