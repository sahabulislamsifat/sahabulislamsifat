import {
  aggregateTopRoutes,
  buildTrafficBuckets,
  countUniquePaths,
  getDhakaStartOfTodayUtc,
  getTrafficWindowStart,
  type TopRouteRow,
  type TrafficBucket,
  type TrafficRange,
} from "@/lib/admin-analytics";
import { computeSiteConfigDiff, type SiteConfigDiffItem } from "@/lib/admin-diff";
import { getOrInitializeSiteConfigRow } from "@/lib/admin-mutations";
import { db } from "@/lib/db";
import type { SiteConfigPayload } from "@/lib/validations";

export interface AdminShellSnapshot {
  draftRevision: number;
  liveRevision: number;
  hasUnpublished: boolean;
  publishedAt: string;
  hitsToday: number;
  identity: SiteConfigPayload["identity"];
}

export interface AdminOverviewPayload {
  range: TrafficRange;
  totalViews: number;
  uniquePaths: number;
  publishedProjects: number;
  hasUnpublished: boolean;
  draftRevision: number;
  liveRevision: number;
  hitsToday: number;
  series: TrafficBucket[];
  topRoutes: TopRouteRow[];
  recentActivity: Array<{
    id: string;
    action: string;
    target: string;
    summary: string;
    createdAt: string;
  }>;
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

  const [config, views, hitsToday, publishedProjects, recentActivity] =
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
      db.pageView.count({
        where: { createdAt: { gte: todayStart } },
      }),
      db.project.count({
        where: { isPublished: true },
      }),
      db.activityLog.findMany({
        orderBy: { createdAt: "desc" },
        take: 8,
      }),
    ]);

  return {
    range,
    totalViews: views.length,
    uniquePaths: countUniquePaths(views),
    publishedProjects,
    hasUnpublished: config.hasUnpublished,
    draftRevision: config.draftRevision,
    liveRevision: config.liveRevision,
    hitsToday,
    series: buildTrafficBuckets(views, range, now),
    topRoutes: aggregateTopRoutes(views, 8),
    recentActivity: recentActivity.map((entry) => ({
      id: entry.id,
      action: entry.action,
      target: entry.target,
      summary: entry.summary,
      createdAt: entry.createdAt.toISOString(),
    })),
  };
}

export interface AdminChangesPayload {
  draftRevision: number;
  liveRevision: number;
  hasUnpublished: boolean;
  publishedAt: string;
  siteConfigDiffs: SiteConfigDiffItem[];
  pendingEntityChanges: Array<{
    id: string;
    action: string;
    target: string;
    summary: string;
    createdAt: string;
  }>;
}

export async function getAdminChangesData(): Promise<AdminChangesPayload> {
  const config = await getOrInitializeSiteConfigRow();
  const pendingEntityChanges = await db.activityLog.findMany({
    where: {
      createdAt: { gt: config.publishedAt },
      NOT: { action: "PUBLISH_LIVE" },
    },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return {
    draftRevision: config.draftRevision,
    liveRevision: config.liveRevision,
    hasUnpublished: config.hasUnpublished,
    publishedAt: config.publishedAt.toISOString(),
    siteConfigDiffs: computeSiteConfigDiff(
      config.draftPayload,
      config.livePayload
    ),
    pendingEntityChanges: pendingEntityChanges.map((entry) => ({
      id: entry.id,
      action: entry.action,
      target: entry.target,
      summary: entry.summary,
      createdAt: entry.createdAt.toISOString(),
    })),
  };
}
