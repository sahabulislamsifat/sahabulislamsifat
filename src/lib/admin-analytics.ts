export type TrafficRange = "24h" | "7d" | "30d";

export interface RawPageViewRecord {
  path: string;
  referrer: string | null;
  device: string | null;
  createdAt: Date;
}

export interface TrafficBucket {
  key: string;
  label: string;
  views: number;
}

export interface TopRouteRow {
  path: string;
  views: number;
  sharePct: number;
}

export interface ReferrerHostRow {
  host: string;
  views: number;
  sharePct: number;
}

export interface DeviceBreakdownRow {
  device: "desktop" | "mobile";
  label: string;
  views: number;
  sharePct: number;
}

const DHAKA_OFFSET_MS = 6 * 60 * 60 * 1000;
const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;

const SHORT_MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

function toDhakaShiftedDate(date: Date): Date {
  return new Date(date.getTime() + DHAKA_OFFSET_MS);
}

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

function getDhakaHourKey(date: Date): string {
  const shifted = toDhakaShiftedDate(date);
  return `${shifted.getUTCFullYear()}-${pad2(shifted.getUTCMonth() + 1)}-${pad2(shifted.getUTCDate())}T${pad2(shifted.getUTCHours())}`;
}

function getDhakaDayKey(date: Date): string {
  const shifted = toDhakaShiftedDate(date);
  return `${shifted.getUTCFullYear()}-${pad2(shifted.getUTCMonth() + 1)}-${pad2(shifted.getUTCDate())}`;
}

function formatDhakaHourLabel(date: Date): string {
  const shifted = toDhakaShiftedDate(date);
  return `${pad2(shifted.getUTCHours())}:00`;
}

function formatDhakaDayLabel(date: Date): string {
  const shifted = toDhakaShiftedDate(date);
  return `${SHORT_MONTHS[shifted.getUTCMonth()]} ${shifted.getUTCDate()}`;
}

/** Start of the current calendar day in Asia/Dhaka (GMT+6), expressed in UTC Date. */
export function getDhakaStartOfTodayUtc(now = new Date()): Date {
  const shifted = toDhakaShiftedDate(now);
  const startOfShiftedDayMs = Date.UTC(
    shifted.getUTCFullYear(),
    shifted.getUTCMonth(),
    shifted.getUTCDate(),
    0,
    0,
    0,
    0
  );
  return new Date(startOfShiftedDayMs - DHAKA_OFFSET_MS);
}

export function getTrafficWindowStart(
  range: TrafficRange,
  now = new Date()
): Date {
  switch (range) {
    case "24h": {
      const endHourMs = Math.floor(now.getTime() / HOUR_MS) * HOUR_MS;
      return new Date(endHourMs - 23 * HOUR_MS);
    }
    case "7d":
    case "30d": {
      const days = range === "7d" ? 7 : 30;
      const startToday = getDhakaStartOfTodayUtc(now);
      return new Date(startToday.getTime() - (days - 1) * DAY_MS);
    }
  }
}

export function buildTrafficBuckets(
  views: ReadonlyArray<Pick<RawPageViewRecord, "createdAt">>,
  range: TrafficRange,
  now = new Date()
): TrafficBucket[] {
  const start = getTrafficWindowStart(range, now);
  const buckets: TrafficBucket[] = [];
  const countByKey = new Map<string, number>();

  if (range === "24h") {
    for (let i = 0; i < 24; i++) {
      const slot = new Date(start.getTime() + i * HOUR_MS);
      const key = getDhakaHourKey(slot);
      buckets.push({
        key,
        label: formatDhakaHourLabel(slot),
        views: 0,
      });
      countByKey.set(key, 0);
    }

    for (const row of views) {
      if (row.createdAt.getTime() < start.getTime()) continue;
      if (row.createdAt.getTime() > now.getTime()) continue;
      const key = getDhakaHourKey(row.createdAt);
      const current = countByKey.get(key);
      if (current !== undefined) {
        countByKey.set(key, current + 1);
      }
    }
  } else {
    const totalDays = range === "7d" ? 7 : 30;
    for (let i = 0; i < totalDays; i++) {
      const slot = new Date(start.getTime() + i * DAY_MS);
      const key = getDhakaDayKey(slot);
      buckets.push({
        key,
        label: formatDhakaDayLabel(slot),
        views: 0,
      });
      countByKey.set(key, 0);
    }

    for (const row of views) {
      if (row.createdAt.getTime() < start.getTime()) continue;
      if (row.createdAt.getTime() > now.getTime()) continue;
      const key = getDhakaDayKey(row.createdAt);
      const current = countByKey.get(key);
      if (current !== undefined) {
        countByKey.set(key, current + 1);
      }
    }
  }

  return buckets.map((bucket) => ({
    ...bucket,
    views: countByKey.get(bucket.key) ?? 0,
  }));
}

export function aggregateTopRoutes(
  views: ReadonlyArray<Pick<RawPageViewRecord, "path">>,
  limit = 8
): TopRouteRow[] {
  if (views.length === 0) return [];

  const counts = new Map<string, number>();
  for (const row of views) {
    counts.set(row.path, (counts.get(row.path) ?? 0) + 1);
  }

  const total = views.length;
  return Array.from(counts.entries())
    .map(([path, count]) => ({
      path,
      views: count,
      sharePct: Math.round((count / total) * 100),
    }))
    .sort((a, b) => b.views - a.views || a.path.localeCompare(b.path))
    .slice(0, limit);
}

export function countUniquePaths(
  views: ReadonlyArray<Pick<RawPageViewRecord, "path">>
): number {
  return new Set(views.map((v) => v.path)).size;
}

/** Aggregate sanitized referrer hostnames from first-party PageView records. */
export function aggregateReferrerHosts(
  views: ReadonlyArray<Pick<RawPageViewRecord, "referrer">>,
  limit = 10
): ReferrerHostRow[] {
  if (views.length === 0) return [];

  const counts = new Map<string, number>();
  for (const row of views) {
    const rawHost = row.referrer?.trim().toLowerCase();
    const host = rawHost && rawHost.length > 0 ? rawHost : "(direct)";
    counts.set(host, (counts.get(host) ?? 0) + 1);
  }

  const total = views.length;
  return Array.from(counts.entries())
    .map(([host, count]) => ({
      host,
      views: count,
      sharePct: Math.round((count / total) * 100),
    }))
    .sort((a, b) => b.views - a.views || a.host.localeCompare(b.host))
    .slice(0, limit);
}

/** Aggregate Desktop vs. Mobile pageview split without device fingerprinting. */
export function aggregateDeviceBreakdown(
  views: ReadonlyArray<Pick<RawPageViewRecord, "device">>
): DeviceBreakdownRow[] {
  let desktop = 0;
  let mobile = 0;

  for (const row of views) {
    const normalized = row.device?.trim().toLowerCase();
    if (normalized === "mobile") {
      mobile += 1;
    } else {
      desktop += 1;
    }
  }

  const total = desktop + mobile;
  const pct = (count: number) => (total === 0 ? 0 : Math.round((count / total) * 100));

  return [
    {
      device: "desktop",
      label: "Desktop",
      views: desktop,
      sharePct: pct(desktop),
    },
    {
      device: "mobile",
      label: "Mobile",
      views: mobile,
      sharePct: pct(mobile),
    },
  ];
}
