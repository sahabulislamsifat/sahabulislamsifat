'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  Activity,
  Award,
  BarChart3,
  BookOpenCheck,
  CheckCircle2,
  Clock,
  FilePlus2,
  FolderPlus,
  GitCompare,
  PlaySquare,
  Upload,
} from 'lucide-react';
import { TechBrandIcon } from '@/components/chrome/chrome-icons';
import { formatAdminRelativeTime } from '@/components/admin/admin-formatters';
import { AdminChartViewSwitch } from '@/components/admin/admin-segmented-controls';
import { AdminFrostedCard, AdminWorkspaceHeader } from '@/components/admin/admin-ui';
import { AnimatedNumber } from '@/components/ui/animated-number';
import { TrafficAreaChart } from '@/components/admin/traffic-area-chart';
import { useAdminWorkspace } from '@/components/admin/admin-workspace-context';
import { useLocale } from '@/components/providers/locale-provider';
import type { AdminOverviewPayload } from '@/lib/admin-data';

export function OverviewDashboard({ initialData }: { initialData: AdminOverviewPayload }) {
  const { hitsToday } = useAdminWorkspace();
  const { locale, messages } = useLocale();
  const [viewMode, setViewMode] = React.useState<'chart' | 'table'>('chart');
  const overview = messages.admin.overview;
  const numberLocale = locale === 'bn' ? 'bn-BD' : 'en-US';
  const portfolioTotal =
    initialData.publishedProjects +
    initialData.publishedNotes +
    initialData.publishedCertificates +
    initialData.publishedVideos;
  const number = (value: number) =>
    new Intl.NumberFormat(locale === 'bn' ? 'bn-BD' : 'en-US').format(value);

  const quickActions = [
    { href: '/admin/projects', label: overview.addProject, Icon: FolderPlus },
    { href: '/admin/media', label: overview.uploadMedia, Icon: Upload },
    { href: '/admin/videos', label: overview.addVideo, Icon: PlaySquare },
    { href: '/admin/certificates', label: overview.addCertificate, Icon: Award },
    { href: '/admin/notes', label: overview.addNote, Icon: FilePlus2 },
    { href: '/admin/changes', label: overview.reviewChanges, Icon: GitCompare },
    { href: '/admin/telemetry', label: overview.systemAnalyticsAction, Icon: BarChart3 },
  ];

  return (
    <div className="space-y-5">
      <AdminWorkspaceHeader
        eyebrow={messages.admin.overview.eyebrow}
        title={messages.admin.overview.title}
        description={messages.admin.overview.description}
      />

      <section
        aria-label={locale === 'bn' ? 'অ্যাডমিন কেপিআই' : 'Admin KPIs'}
        className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3"
      >
        <Link href="/admin/telemetry" className="block min-w-0">
          <AdminFrostedCard className="h-full p-4 transition-colors hover:border-primary-line">
            <div className="text-xs font-medium text-muted-foreground">{overview.visitorHits}</div>
            <div className="mt-2 text-[28px] leading-none font-semibold tracking-[-0.03em] text-foreground tabular-nums">
              <AnimatedNumber value={number(hitsToday)} locale={numberLocale} />
            </div>
            <div className="mt-2 font-mono text-[11px] text-ink-soft tabular-nums">
              {overview.dhakaToday} ·{' '}
              <AnimatedNumber value={number(initialData.totalViews)} locale={numberLocale} /> /{' '}
              {initialData.range}
            </div>
          </AdminFrostedCard>
        </Link>

        <Link href="/admin/projects" className="block min-w-0">
          <AdminFrostedCard className="h-full p-4 transition-colors hover:border-primary-line">
            <div className="text-xs font-medium text-muted-foreground">
              {overview.publishedPortfolio}
            </div>
            <div className="mt-2 text-[28px] leading-none font-semibold tracking-[-0.03em] text-foreground tabular-nums">
              <AnimatedNumber value={number(portfolioTotal)} locale={numberLocale} />
            </div>
            <div className="mt-2 space-y-1 font-mono text-[10px] leading-relaxed text-ink-soft tabular-nums">
              <div>
                <AnimatedNumber
                  value={number(initialData.publishedProjects)}
                  locale={numberLocale}
                />{' '}
                {overview.projectsSuffix} ·{' '}
                <AnimatedNumber value={number(initialData.publishedNotes)} locale={numberLocale} />{' '}
                {overview.notesSuffix}
              </div>
              <div>
                <AnimatedNumber
                  value={number(initialData.publishedCertificates)}
                  locale={numberLocale}
                />{' '}
                {overview.credentialsSuffix} ·{' '}
                <AnimatedNumber value={number(initialData.publishedVideos)} locale={numberLocale} />{' '}
                {overview.videosSuffix} ·{' '}
                <AnimatedNumber value={number(initialData.activeVentures)} locale={numberLocale} />{' '}
                {locale === 'bn' ? 'টি উদ্যোগ' : 'ventures'}
              </div>
            </div>
          </AdminFrostedCard>
        </Link>

        <Link href="/admin/telemetry" className="block min-w-0">
          <AdminFrostedCard className="h-full p-4 transition-colors hover:border-primary-line">
            <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <CheckCircle2 className="size-3.5 text-success" />
              <span>{overview.infrastructureHealth}</span>
            </div>
            <div className="mt-2 flex items-baseline gap-2 text-[26px] leading-none font-semibold text-foreground tabular-nums">
              <span>
                <AnimatedNumber
                  value={number(initialData.databaseStats.latencyMs)}
                  locale={numberLocale}
                  suffix=" ms"
                />
              </span>
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[10.5px] text-ink-soft tabular-nums">
              <span className="inline-flex items-center gap-1">
                <TechBrandIcon name="PostgreSQL" size={13} />
                <span>
                  <AnimatedNumber
                    value={number(initialData.databaseStats.totalRows)}
                    locale={numberLocale}
                  />{' '}
                  {overview.rows}
                </span>
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                <TechBrandIcon name="Cloudflare R2" size={13} />
                <span>
                  {initialData.mediaStats.configured ? overview.r2Active : overview.r2Off}
                </span>
              </span>
            </div>
          </AdminFrostedCard>
        </Link>
      </section>

      <section
        aria-label={
          locale === 'bn' ? 'সাত দিনের ভিজিটর অ্যানালিটিক্স' : 'Seven day visitor analytics'
        }
        className="grid min-w-0 grid-cols-1 gap-4 xl:grid-cols-12"
      >
        <AdminFrostedCard className="min-w-0 xl:col-span-7">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
            <h2 className="m-0 text-sm font-semibold text-foreground">{overview.trafficHeading}</h2>
            <div className="flex items-center gap-2">
              <AdminChartViewSwitch
                viewMode={viewMode}
                layoutId="overview-traffic-view"
                onChange={setViewMode}
                labels={{ chart: overview.chartLabel, table: overview.tableLabel }}
                ariaLabel={overview.chartView}
              />
            </div>
          </div>
          <TrafficAreaChart
            series={initialData.series}
            viewMode={viewMode}
            labels={{
              bucket: overview.trafficBucket,
              views: overview.pageViews,
              share: overview.relativeShare,
              noTraffic: overview.noTraffic,
              privacyNote: overview.privacyNote,
              chartAria: overview.chartView,
            }}
          />
        </AdminFrostedCard>

        <AdminFrostedCard className="min-w-0 xl:col-span-5">
          <div className="mb-3 flex items-center justify-between gap-2 border-b border-line pb-3">
            <h2 className="m-0 text-sm font-semibold text-foreground">
              {overview.topRoutesHeading}
            </h2>
            <span className="font-mono text-[10px] text-muted-foreground">{initialData.range}</span>
          </div>
          {initialData.topRoutes.length === 0 ? (
            <p className="py-8 text-center text-xs text-muted-foreground">{overview.noRoutes}</p>
          ) : (
            <ol className="m-0 grid list-none gap-3 p-0">
              {initialData.topRoutes.slice(0, 5).map((route) => (
                <li
                  key={route.path}
                  className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-1.5"
                >
                  <span className="min-w-0 break-all font-mono text-[11px] text-foreground">
                    {route.path}
                  </span>
                  <span className="font-mono text-[11px] font-medium tabular-nums text-foreground">
                    {number(route.views)}
                  </span>
                  <span className="h-1.5 overflow-hidden rounded-xs bg-muted" aria-hidden="true">
                    <span
                      className="block h-full rounded-xs bg-primary"
                      style={{ width: `${Math.max(0, Math.min(100, route.sharePct))}%` }}
                    />
                  </span>
                  <span className="text-right font-mono text-[10px] tabular-nums text-muted-foreground">
                    {number(route.sharePct)}%
                  </span>
                </li>
              ))}
            </ol>
          )}
        </AdminFrostedCard>
      </section>

      <AdminFrostedCard className="p-3.5 sm:p-4">
        <div className="mb-3 flex items-center gap-2">
          <BookOpenCheck className="size-4 text-primary-text" />
          <h2 className="m-0 text-sm font-semibold text-foreground">{overview.quickActions}</h2>
        </div>
        <div className="flex flex-wrap gap-2">
          {quickActions.map(({ href, label, Icon }) => (
            <Link
              key={href}
              href={href}
              className="inline-flex h-9 items-center gap-1.5 rounded-xs border border-line bg-surface-solid px-3 text-xs font-medium text-foreground no-underline transition-colors hover:border-primary-line hover:bg-primary-soft/35"
            >
              <Icon className="size-3.5 text-primary-text" />
              <span>{label}</span>
            </Link>
          ))}
        </div>
      </AdminFrostedCard>

      <AdminFrostedCard className="p-3.5 lg:p-5">
        <div className="flex items-center justify-between gap-2 border-b border-line pb-3">
          <div className="flex min-w-0 items-center gap-2">
            <Activity className="size-4 shrink-0 text-primary-text" />
            <h2 className="m-0 text-sm font-semibold text-foreground">
              {messages.admin.overview.recentActivity}
            </h2>
          </div>
          <Link
            href="/admin/activity"
            className="shrink-0 font-mono text-[11px] whitespace-nowrap text-primary-text hover:underline"
          >
            {overview.allLogs}
          </Link>
        </div>
        {initialData.recentActivity.length === 0 ? (
          <p className="py-6 text-center text-xs text-muted-foreground">{overview.noAudit}</p>
        ) : (
          <ul className="m-0 mt-3 grid list-none gap-2.5 p-0">
            {initialData.recentActivity.map((entry) => (
              <li
                key={entry.id}
                className="flex items-start justify-between gap-3 border-b border-line pb-2.5 last:border-b-0 last:pb-0"
              >
                <div className="min-w-0 flex-1">
                  <div className="line-clamp-2 text-xs font-medium leading-snug text-foreground wrap-anywhere">
                    {entry.target}
                  </div>
                  <div className="mt-0.5 font-mono text-[10.5px] text-muted-foreground wrap-anywhere">
                    {messages.admin.activity.actionLabels[
                      entry.action as keyof typeof messages.admin.activity.actionLabels
                    ] ?? entry.action.replaceAll('_', ' ')}
                  </div>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1 font-mono text-[10.5px] whitespace-nowrap text-muted-foreground tabular-nums">
                  <Clock className="size-3" />
                  <span>{formatAdminRelativeTime(entry.createdAt, locale)}</span>
                </span>
              </li>
            ))}
          </ul>
        )}
      </AdminFrostedCard>
    </div>
  );
}
