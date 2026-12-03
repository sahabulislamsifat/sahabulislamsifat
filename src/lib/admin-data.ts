import {
  aggregateDeviceBreakdown,
  aggregateReferrerHosts,
  aggregateTopRoutes,
  buildTrafficBuckets,
  countUniquePaths,
  getDhakaStartOfTodayUtc,
  getTrafficWindowStart,
  type DeviceBreakdownRow,
  type ReferrerHostRow,
  type TopRouteRow,
  type TrafficBucket,
  type TrafficRange,
} from "@/lib/admin-analytics";
import {
  computeEffectiveHasUnpublished,
  computeSiteConfigDiff,
  type SiteConfigDiffItem,
} from "@/lib/admin-diff";
import {
  getOrInitializeSiteConfigRow,
  PENDING_ENTITY_MUTATION_ACTIONS,
} from "@/lib/admin-mutations";
import { db } from "@/lib/db";
import { getGitHubSnapshot, type GitHubSnapshot } from "@/lib/github";
import { isR2Configured } from "@/lib/r2";
import { getServerRuntimeHealth, type ServerRuntimeHealth } from "@/lib/admin-runtime-health";
import { getCanonicalSiteUrl } from "@/lib/seo";
import type { SiteConfigPayload } from "@/lib/validations";

export interface AdminShellSnapshot {
  draftRevision: number;
  liveRevision: number;
  hasUnpublished: boolean;
  publishedAt: string;
  hitsToday: number;
  identity: SiteConfigPayload["identity"];
}

export interface AdminActivitySummaryItem {
  id: string;
  action: string;
  target: string;
  summary: string;
  createdAt: string;
}

export interface AdminTableCounts {
  projects: number;
  experiences: number;
  skillTracks: number;
  capabilities: number;
  certificates: number;
  storyChapters: number;
  nowEntries: number;
  profileLinks: number;
  fieldNotes: number;
  videos: number;
  mediaAssets: number;
  pageViews: number;
  activityLogs: number;
}

export interface AdminOverviewPayload {
  range: TrafficRange;
  totalViews: number;
  uniquePaths: number;
  publishedProjects: number;
  publishedNotes: number;
  publishedCertificates: number;
  publishedVideos: number;
  activeVentures: number;
  hasUnpublished: boolean;
  draftRevision: number;
  liveRevision: number;
  hitsToday: number;
  series: TrafficBucket[];
  topRoutes: TopRouteRow[];
  recentPublishes: AdminActivitySummaryItem[];
  recentActivity: AdminActivitySummaryItem[];
  databaseStats: {
    latencyMs: number;
    totalRows: number;
    tables: AdminTableCounts;
  };
  mediaStats: {
    configured: boolean;
    totalObjects: number;
    totalBytes: number;
    latestUploadAt: string | null;
  };
}

export interface AdminAnalyticsPayload {
  range: TrafficRange;
  totalViews: number;
  uniquePaths: number;
  hitsToday: number;
  series: TrafficBucket[];
  topRoutes: TopRouteRow[];
  referrers: ReferrerHostRow[];
  devices: DeviceBreakdownRow[];
}

export interface AdminInfrastructurePayload {
  range: TrafficRange;
  totalViews: number;
  uniquePaths: number;
  series: TrafficBucket[];
  topRoutes: TopRouteRow[];
  recentPublishes: AdminActivitySummaryItem[];
  recentActivity: AdminActivitySummaryItem[];
  databaseStats: {
    latencyMs: number;
    totalRows: number;
    tables: AdminTableCounts;
  };
  mediaStats: {
    configured: boolean;
    totalObjects: number;
    totalBytes: number;
    latestUploadAt: string | null;
  };
  runtime: {
    environment: string;
    region: string;
    nodeVersion: string;
    canonicalOrigin: string;
    hasUnpublished: boolean;
    draftRevision: number;
    liveRevision: number;
    publishedAt: string;
  };
}

function serializeActivityItem(entry: {
  id: string;
  action: string;
  target: string;
  summary: string;
  createdAt: Date;
}): AdminActivitySummaryItem {
  return {
    id: entry.id,
    action: entry.action,
    target: entry.target,
    summary: entry.summary,
    createdAt: entry.createdAt.toISOString(),
  };
}

async function queryInfraMetrics() {
  const pingStartedAt = performance.now();
  const queryLatency = db
    .$queryRaw`SELECT 1`
    .then(() => Math.max(1, Math.round(performance.now() - pingStartedAt)));

  const [
    projectCount,
    experienceCount,
    skillTrackCount,
    capabilityCount,
    certificateCount,
    storyCount,
    nowCount,
    linkCount,
    fieldNoteCount,
    videoCount,
    mediaAggregate,
    pageViewCount,
    activityLogCount,
    latencyMs,
  ] = await Promise.all([
    db.project.count(),
    db.experience.count(),
    db.skillTrack.count(),
    db.capability.count(),
    db.certificate.count(),
    db.storyChapter.count(),
    db.nowEntry.count(),
    db.profileLink.count(),
    db.fieldNote.count(),
    db.videoShowcase.count(),
    db.mediaAsset.aggregate({
      _count: { _all: true },
      _sum: { sizeBytes: true },
      _max: { createdAt: true },
    }),
    db.pageView.count(),
    db.activityLog.count(),
    queryLatency,
  ]);

  const mediaAssetsCount = mediaAggregate._count._all;
  const totalRows =
    projectCount +
    experienceCount +
    skillTrackCount +
    capabilityCount +
    certificateCount +
    storyCount +
    nowCount +
    linkCount +
    fieldNoteCount +
    videoCount +
    mediaAssetsCount +
    pageViewCount +
    activityLogCount;

  return {
    databaseStats: {
      latencyMs,
      totalRows,
      tables: {
        projects: projectCount,
        experiences: experienceCount,
        skillTracks: skillTrackCount,
        capabilities: capabilityCount,
        certificates: certificateCount,
        storyChapters: storyCount,
        nowEntries: nowCount,
        profileLinks: linkCount,
        fieldNotes: fieldNoteCount,
        videos: videoCount,
        mediaAssets: mediaAssetsCount,
        pageViews: pageViewCount,
        activityLogs: activityLogCount,
      },
    },
    mediaStats: {
      configured: isR2Configured(),
      totalObjects: mediaAssetsCount,
      totalBytes: mediaAggregate._sum.sizeBytes ?? 0,
      latestUploadAt: mediaAggregate._max.createdAt
        ? mediaAggregate._max.createdAt.toISOString()
        : null,
    },
  };
}

export async function getAdminShellSnapshot(): Promise<AdminShellSnapshot> {
  const todayStart = getDhakaStartOfTodayUtc();
  const [config, hitsToday] = await Promise.all([
    getOrInitializeSiteConfigRow(),
    db.pageView.count({
      where: {
        createdAt: { gte: todayStart },
      },
    }),
  ]);

  return {
    draftRevision: config.draftRevision,
    liveRevision: config.liveRevision,
    hasUnpublished: config.hasUnpublished,
    publishedAt: config.publishedAt.toISOString(),
    hitsToday,
    identity: config.draftPayload.identity,
  };
}

export async function getAdminOverviewData(
  range: TrafficRange = "7d"
): Promise<AdminOverviewPayload> {
  const now = new Date();
  const windowStart = getTrafficWindowStart(range, now);
  const todayStart = getDhakaStartOfTodayUtc(now);

  const [
    config,
    views,
    hitsToday,
    publishedProjects,
    publishedNotes,
    publishedCertificates,
    publishedVideos,
    recentPublishes,
    recentActivity,
    infra,
  ] = await Promise.all([
    getOrInitializeSiteConfigRow(),
    db.pageView.findMany({
      where: { createdAt: { gte: windowStart } },
      select: {
        path: true,
        referrer: true,
        device: true,
        createdAt: true,
      },
      orderBy: { createdAt: "asc" },
    }),
    db.pageView.count({
      where: { createdAt: { gte: todayStart } },
    }),
    db.project.count({
      where: { isPublished: true },
    }),
    db.fieldNote.count({
      where: { isPublished: true },
    }),
    db.certificate.count({ where: { isVisible: true } }),
    db.videoShowcase.count({ where: { isVisible: true } }),
    db.activityLog.findMany({
      where: { action: "PUBLISH_LIVE" },
      orderBy: { createdAt: "desc" },
      take: 3,
    }),
    db.activityLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 6,
    }),
    queryInfraMetrics(),
  ]);

  return {
    range,
    totalViews: views.length,
    uniquePaths: countUniquePaths(views),
    publishedProjects,
    publishedNotes,
    publishedCertificates,
    publishedVideos,
    activeVentures: Array.isArray(config.livePayload.ventures)
      ? config.livePayload.ventures.length
      : 0,
    hasUnpublished: config.hasUnpublished,
    draftRevision: config.draftRevision,
    liveRevision: config.liveRevision,
    hitsToday,
    series: buildTrafficBuckets(views, range, now),
    topRoutes: aggregateTopRoutes(views, 5),
    recentPublishes: recentPublishes.map(serializeActivityItem),
    recentActivity: recentActivity.map(serializeActivityItem),
    databaseStats: infra.databaseStats,
    mediaStats: infra.mediaStats,
  };
}

export async function getAdminAnalyticsData(
  range: TrafficRange = "7d"
): Promise<AdminAnalyticsPayload> {
  const now = new Date();
  const windowStart = getTrafficWindowStart(range, now);
  const todayStart = getDhakaStartOfTodayUtc(now);

  const [views, hitsToday] = await Promise.all([
    db.pageView.findMany({
      where: { createdAt: { gte: windowStart } },
      select: {
        path: true,
        referrer: true,
        device: true,
        createdAt: true,
      },
      orderBy: { createdAt: "asc" },
    }),
    db.pageView.count({
      where: { createdAt: { gte: todayStart } },
    }),
  ]);

  return {
    range,
    totalViews: views.length,
    uniquePaths: countUniquePaths(views),
    hitsToday,
    series: buildTrafficBuckets(views, range, now),
    topRoutes: aggregateTopRoutes(views, 20),
    referrers: aggregateReferrerHosts(views, 12),
    devices: aggregateDeviceBreakdown(views),
  };
}

export async function getAdminInfrastructureData(
  range: TrafficRange = "7d"
): Promise<AdminInfrastructurePayload> {
  const now = new Date();
  const windowStart = getTrafficWindowStart(range, now);

  const [config, views, recentPublishes, recentActivity, infra] =
    await Promise.all([
      getOrInitializeSiteConfigRow(),
      db.pageView.findMany({
        where: { createdAt: { gte: windowStart } },
        select: {
          path: true,
          referrer: true,
          device: true,
          createdAt: true,
        },
        orderBy: { createdAt: "asc" },
      }),
      db.activityLog.findMany({
        where: { action: "PUBLISH_LIVE" },
        orderBy: { createdAt: "desc" },
        take: 4,
      }),
      db.activityLog.findMany({
        orderBy: { createdAt: "desc" },
        take: 6,
      }),
      queryInfraMetrics(),
    ]);

  return {
    range,
    totalViews: views.length,
    uniquePaths: countUniquePaths(views),
    series: buildTrafficBuckets(views, range, now),
    topRoutes: aggregateTopRoutes(views, 6),
    recentPublishes: recentPublishes.map(serializeActivityItem),
    recentActivity: recentActivity.map(serializeActivityItem),
    databaseStats: infra.databaseStats,
    mediaStats: infra.mediaStats,
    runtime: {
      environment: process.env.VERCEL_ENV || process.env.NODE_ENV || "production",
      region: process.env.VERCEL_REGION || "local",
      nodeVersion: process.version,
      canonicalOrigin: getCanonicalSiteUrl(config.livePayload.seo.siteUrl),
      hasUnpublished: config.hasUnpublished,
      draftRevision: config.draftRevision,
      liveRevision: config.liveRevision,
      publishedAt: config.publishedAt.toISOString(),
    },
  };
}

export interface AdminTelemetryPayload
  extends AdminAnalyticsPayload,
    Omit<AdminInfrastructurePayload, "range" | "totalViews" | "uniquePaths" | "series" | "topRoutes"> {
  github: GitHubSnapshot;
  runtimeHealth: ServerRuntimeHealth;
}

export interface AdminChangesPayload {
  draftRevision: number;
  liveRevision: number;
  hasUnpublished: boolean;
  publishedAt: string;
  siteConfigDiffs: SiteConfigDiffItem[];
  pendingEntityChanges: AdminActivitySummaryItem[];
}

export async function getAdminTelemetryData(
  range: TrafficRange = "7d"
): Promise<AdminTelemetryPayload> {
  const now = new Date();
  const windowStart = getTrafficWindowStart(range, now);
  const todayStart = getDhakaStartOfTodayUtc(now);

  const [
    config,
    views,
    hitsToday,
    recentPublishes,
    recentActivity,
    infra,
    github,
    runtimeHealth,
  ] = await Promise.all([
    getOrInitializeSiteConfigRow(),
    db.pageView.findMany({
      where: { createdAt: { gte: windowStart } },
      select: {
        path: true,
        referrer: true,
        device: true,
        createdAt: true,
      },
      orderBy: { createdAt: "asc" },
    }),
    db.pageView.count({
      where: { createdAt: { gte: todayStart } },
    }),
    db.activityLog.findMany({
      where: { action: "PUBLISH_LIVE" },
      orderBy: { createdAt: "desc" },
      take: 4,
    }),
    db.activityLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 6,
    }),
    queryInfraMetrics(),
    getGitHubSnapshot(),
    getServerRuntimeHealth(),
  ]);

  return {
    range,
    totalViews: views.length,
    uniquePaths: countUniquePaths(views),
    hitsToday,
    series: buildTrafficBuckets(views, range, now),
    topRoutes: aggregateTopRoutes(views, 20),
    referrers: aggregateReferrerHosts(views, 12),
    devices: aggregateDeviceBreakdown(views),
    recentPublishes: recentPublishes.map(serializeActivityItem),
    recentActivity: recentActivity.map(serializeActivityItem),
    databaseStats: infra.databaseStats,
    mediaStats: infra.mediaStats,
    github,
    runtimeHealth,
    runtime: {
      environment: process.env.VERCEL_ENV || process.env.NODE_ENV || "production",
      region: process.env.VERCEL_REGION || "local",
      nodeVersion: process.version,
      canonicalOrigin: getCanonicalSiteUrl(config.livePayload.seo.siteUrl),
      hasUnpublished: config.hasUnpublished,
      draftRevision: config.draftRevision,
      liveRevision: config.liveRevision,
      publishedAt: config.publishedAt.toISOString(),
    },
  };
}

export async function getAdminChangesData(): Promise<AdminChangesPayload> {
  const config = await getOrInitializeSiteConfigRow();
  const pendingEntityChanges = await db.activityLog.findMany({
    where: {
      createdAt: { gt: config.publishedAt },
      action: { in: [...PENDING_ENTITY_MUTATION_ACTIONS] },
    },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return {
    draftRevision: config.draftRevision,
    liveRevision: config.liveRevision,
    hasUnpublished: computeEffectiveHasUnpublished(
      config.draftPayload,
      config.livePayload,
      pendingEntityChanges.length
    ),
    publishedAt: config.publishedAt.toISOString(),
    siteConfigDiffs: computeSiteConfigDiff(
      config.draftPayload,
      config.livePayload
    ),
    pendingEntityChanges: pendingEntityChanges.map(serializeActivityItem),
  };
}
