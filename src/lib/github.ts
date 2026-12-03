import { unstable_cache } from "next/cache";
import { db } from "@/lib/db";
import { Prisma } from "@/generated/prisma/client";

export const GITHUB_USERNAME = "sahabulislamsifat" as const;
const GITHUB_API_BASE = "https://api.github.com";
const GITHUB_PROFILE_URL = `https://github.com/${GITHUB_USERNAME}`;
export const GITHUB_TIMEOUT_MS = 15_000;
export const GITHUB_RETRY_DELAY_MS = 600;
const GITHUB_MAX_RETRIES = 1;

export type GitHubFailureReason =
  | "rate_limit"
  | "timeout"
  | "network"
  | "server"
  | "http"
  | "invalid_response"
  | "unavailable";

export interface GitHubRepoStats {
  name: string;
  fullName: string;
  htmlUrl: string;
  stars: number;
  forks: number;
  language: string | null;
  updatedAt: string;
  pushedAt: string;
}

export interface GitHubPublicEventItem {
  id: string;
  type: string;
  repoName: string;
  repoUrl: string;
  createdAt: string;
}

export interface GitHubSnapshot {
  status: "live" | "cached_fallback" | "unavailable";
  login: string;
  htmlUrl: string;
  publicRepos: number;
  followers: number;
  following: number;
  topLanguages: string[];
  reposByName: Record<string, GitHubRepoStats>;
  recentEvents: GitHubPublicEventItem[];
  fetchedAt: string;
  lastSyncedAt: string | null;
  fallbackReason?: GitHubFailureReason;
}

export type GitHubLiveFetchResult =
  | { ok: true; snapshot: GitHubSnapshot }
  | { ok: false; reason: GitHubFailureReason };

export interface GitHubSnapshotDependencies {
  fetchLive?: () => Promise<GitHubLiveFetchResult>;
  readStored?: () => Promise<
    { snapshot: GitHubSnapshot; lastSyncedAt: string } | null
  >;
  writeStored?: (snapshot: GitHubSnapshot) => Promise<string | null>;
}

type StoredGitHubSnapshot = Omit<
  GitHubSnapshot,
  "lastSyncedAt" | "fallbackReason"
> & { status: "live" };

interface RawGitHubUser {
  login?: unknown;
  html_url?: unknown;
  public_repos?: unknown;
  followers?: unknown;
  following?: unknown;
}

interface RawGitHubRepo {
  name?: unknown;
  full_name?: unknown;
  html_url?: unknown;
  private?: unknown;
  fork?: unknown;
  stargazers_count?: unknown;
  forks_count?: unknown;
  language?: unknown;
  updated_at?: unknown;
  pushed_at?: unknown;
}

interface RawGitHubEvent {
  id?: unknown;
  type?: unknown;
  repo?: { name?: unknown } | null;
  created_at?: unknown;
}

function asNonNegativeInt(value: unknown): number {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0) {
    return 0;
  }
  return Math.floor(value);
}

function asNonEmptyString(value: unknown): string | null {
  return typeof value === "string" && value.trim().length > 0
    ? value.trim()
    : null;
}

export function createUnavailableGitHubSnapshot(
  fetchedAt = new Date().toISOString(),
  fallbackReason: GitHubFailureReason = "unavailable"
): GitHubSnapshot {
  return {
    status: "unavailable",
    login: GITHUB_USERNAME,
    htmlUrl: GITHUB_PROFILE_URL,
    publicRepos: 0,
    followers: 0,
    following: 0,
    topLanguages: [],
    reposByName: {},
    recentEvents: [],
    fetchedAt,
    lastSyncedAt: null,
    fallbackReason,
  };
}

/**
 * Normalizes validated public REST API payloads from GitHub into a compact,
 * private-repo-safe snapshot.
 */
export function parseGitHubSnapshotPayload({
  userJson,
  reposJson,
  eventsJson,
  fetchedAt = new Date().toISOString(),
}: {
  userJson: RawGitHubUser | null | undefined;
  reposJson?: unknown;
  eventsJson?: unknown;
  fetchedAt?: string;
}): GitHubSnapshot {
  if (!userJson || typeof userJson !== "object") {
    return createUnavailableGitHubSnapshot(fetchedAt);
  }

  const login = asNonEmptyString(userJson.login) ?? GITHUB_USERNAME;
  const htmlUrl = asNonEmptyString(userJson.html_url) ?? GITHUB_PROFILE_URL;
  const reposByName: Record<string, GitHubRepoStats> = {};
  const languageCounts = new Map<string, number>();

  const repoList = Array.isArray(reposJson) ? (reposJson as RawGitHubRepo[]) : [];
  for (const raw of repoList) {
    if (!raw || typeof raw !== "object" || raw.private === true) continue;
    const name = asNonEmptyString(raw.name);
    const repoHtmlUrl = asNonEmptyString(raw.html_url);
    if (!name || !repoHtmlUrl) continue;

    const fullName = asNonEmptyString(raw.full_name) ?? `${login}/${name}`;
    const language = asNonEmptyString(raw.language);
    const stats: GitHubRepoStats = {
      name,
      fullName,
      htmlUrl: repoHtmlUrl,
      stars: asNonNegativeInt(raw.stargazers_count),
      forks: asNonNegativeInt(raw.forks_count),
      language,
      updatedAt: asNonEmptyString(raw.updated_at) ?? fetchedAt,
      pushedAt: asNonEmptyString(raw.pushed_at) ?? fetchedAt,
    };

    reposByName[name.toLowerCase()] = stats;

    if (language && raw.fork !== true) {
      languageCounts.set(language, (languageCounts.get(language) ?? 0) + 1);
    }
  }

  // If every public repo happens to be a fork, fall back to all public repos for languages.
  if (languageCounts.size === 0) {
    for (const stats of Object.values(reposByName)) {
      if (stats.language) {
        languageCounts.set(
          stats.language,
          (languageCounts.get(stats.language) ?? 0) + 1
        );
      }
    }
  }

  const topLanguages = Array.from(languageCounts.entries())
    .sort((a, b) => (b[1] !== a[1] ? b[1] - a[1] : a[0].localeCompare(b[0])))
    .slice(0, 5)
    .map(([lang]) => lang);

  const eventList = Array.isArray(eventsJson)
    ? (eventsJson as RawGitHubEvent[])
    : [];
  const recentEvents: GitHubPublicEventItem[] = [];
  for (const raw of eventList) {
    if (!raw || typeof raw !== "object") continue;
    const id = asNonEmptyString(raw.id);
    const type = asNonEmptyString(raw.type) ?? "PublicEvent";
    const repoName = asNonEmptyString(raw.repo?.name);
    const createdAt = asNonEmptyString(raw.created_at) ?? fetchedAt;
    if (!id || !repoName) continue;

    recentEvents.push({
      id,
      type,
      repoName,
      repoUrl: `https://github.com/${repoName}`,
      createdAt,
    });
    if (recentEvents.length >= 5) break;
  }

  return {
    status: "live",
    login,
    htmlUrl,
    publicRepos: asNonNegativeInt(userJson.public_repos),
    followers: asNonNegativeInt(userJson.followers),
    following: asNonNegativeInt(userJson.following),
    topLanguages,
    reposByName,
    recentEvents,
    fetchedAt,
    lastSyncedAt: fetchedAt,
  };
}

/**
 * Matches only projects that explicitly expose an open-source GitHub repoUrl
 * owned by @sahabulislamsifat. Private builds (repoUrl: null) always receive null.
 */
export function matchPublicProjectRepoStats(
  repoUrl: string | null | undefined,
  snapshot: GitHubSnapshot | null | undefined
): GitHubRepoStats | null {
  if (
    !repoUrl ||
    !repoUrl.trim() ||
    !snapshot ||
    (snapshot.status !== "live" && snapshot.status !== "cached_fallback")
  ) {
    return null;
  }

  let parsed: URL;
  try {
    parsed = new URL(repoUrl.trim());
  } catch {
    return null;
  }

  const host = parsed.hostname.toLowerCase();
  if (host !== "github.com" && host !== "www.github.com") {
    return null;
  }

  const segments = parsed.pathname.split("/").filter(Boolean);
  if (segments.length < 2) return null;

  const owner = (segments[0] ?? "").toLowerCase();
  const repoName = (segments[1] ?? "").replace(/\.git$/iu, "").toLowerCase();
  if (owner !== GITHUB_USERNAME || !repoName) {
    return null;
  }

  return snapshot.reposByName[repoName] ?? null;
}

type GitHubJsonResult<T> =
  | { ok: true; data: T }
  | { ok: false; reason: GitHubFailureReason };

type GitHubFetch = typeof fetch;
type GitHubWait = (milliseconds: number) => Promise<void>;

const waitForRetry: GitHubWait = (milliseconds) =>
  new Promise((resolve) => setTimeout(resolve, milliseconds));

async function fetchGitHubJson<T>(
  path: string,
  headers: Record<string, string>,
  fetcher: GitHubFetch,
  wait: GitHubWait
): Promise<GitHubJsonResult<T>> {
  let lastReason: GitHubFailureReason = "network";

  for (let attempt = 0; attempt <= GITHUB_MAX_RETRIES; attempt += 1) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), GITHUB_TIMEOUT_MS);

    try {
      const response = await fetcher(`${GITHUB_API_BASE}${path}`, {
        method: "GET",
        headers,
        signal: controller.signal,
        cache: "no-store",
      });

      if (response.ok) {
        try {
          return { ok: true, data: (await response.json()) as T };
        } catch {
          return { ok: false, reason: "invalid_response" };
        }
      }

      if (response.status === 403 || response.status === 429) {
        return { ok: false, reason: "rate_limit" };
      }

      lastReason = response.status === 408
        ? "timeout"
        : response.status >= 500
          ? "server"
          : "http";
      if (attempt === GITHUB_MAX_RETRIES || (response.status < 500 && response.status !== 408)) {
        return { ok: false, reason: lastReason };
      }
    } catch {
      lastReason = controller.signal.aborted ? "timeout" : "network";
      if (attempt === GITHUB_MAX_RETRIES) {
        return { ok: false, reason: lastReason };
      }
    } finally {
      clearTimeout(timeout);
    }

    await wait(GITHUB_RETRY_DELAY_MS);
  }

  return { ok: false, reason: lastReason };
}

export async function fetchGitHubSnapshotFromApi({
  fetcher = fetch,
  wait = waitForRetry,
}: {
  fetcher?: GitHubFetch;
  wait?: GitHubWait;
} = {}): Promise<GitHubLiveFetchResult> {
  const token = process.env.GITHUB_TOKEN?.trim();
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "sahabulislamsifat-portfolio",
    "X-GitHub-Api-Version": "2022-11-28",
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const [user, repos, events] = await Promise.all([
    fetchGitHubJson<RawGitHubUser>(
      `/users/${GITHUB_USERNAME}`,
      headers,
      fetcher,
      wait
    ),
    fetchGitHubJson<unknown[]>(
      `/users/${GITHUB_USERNAME}/repos?per_page=100&sort=pushed&type=owner`,
      headers,
      fetcher,
      wait
    ),
    fetchGitHubJson<unknown[]>(
      `/users/${GITHUB_USERNAME}/events/public?per_page=10`,
      headers,
      fetcher,
      wait
    ),
  ]);

  const rateLimitFailure = [user, repos, events].find(
    (result) => !result.ok && result.reason === "rate_limit"
  );
  if (rateLimitFailure && !rateLimitFailure.ok) {
    return { ok: false, reason: "rate_limit" };
  }

  for (const result of [user, repos, events]) {
    if (!result.ok) return { ok: false, reason: result.reason };
  }

  if (!user.ok || !repos.ok || !events.ok) {
    return { ok: false, reason: "invalid_response" };
  }

  if (asNonEmptyString(user.data.login)?.toLowerCase() !== GITHUB_USERNAME) {
    return { ok: false, reason: "invalid_response" };
  }

  const snapshot = parseGitHubSnapshotPayload({
    userJson: user.data,
    reposJson: repos.data,
    eventsJson: events.data,
    fetchedAt: new Date().toISOString(),
  });

  return snapshot.status === "live"
    ? { ok: true, snapshot }
    : { ok: false, reason: "invalid_response" };
}

function snapshotToJson(snapshot: GitHubSnapshot): Prisma.InputJsonObject {
  const reposByName: Record<string, Prisma.InputJsonValue> = {};
  for (const [key, repo] of Object.entries(snapshot.reposByName)) {
    reposByName[key] = {
      name: repo.name,
      fullName: repo.fullName,
      htmlUrl: repo.htmlUrl,
      stars: repo.stars,
      forks: repo.forks,
      language: repo.language,
      updatedAt: repo.updatedAt,
      pushedAt: repo.pushedAt,
    };
  }

  return {
    status: "live",
    login: snapshot.login,
    htmlUrl: snapshot.htmlUrl,
    publicRepos: snapshot.publicRepos,
    followers: snapshot.followers,
    following: snapshot.following,
    topLanguages: [...snapshot.topLanguages],
    reposByName,
    recentEvents: snapshot.recentEvents.map((event) => ({
      id: event.id,
      type: event.type,
      repoName: event.repoName,
      repoUrl: event.repoUrl,
      createdAt: event.createdAt,
    })),
    fetchedAt: snapshot.fetchedAt,
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isNonNegativeInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0;
}

function isValidStoredSnapshot(value: unknown): value is StoredGitHubSnapshot {
  if (!isRecord(value) || value.status !== "live") return false;
  if (
    value.login !== GITHUB_USERNAME ||
    typeof value.htmlUrl !== "string" ||
    !value.htmlUrl.startsWith("https://github.com/") ||
    !isNonNegativeInteger(value.publicRepos) ||
    !isNonNegativeInteger(value.followers) ||
    !isNonNegativeInteger(value.following) ||
    typeof value.fetchedAt !== "string" ||
    !Array.isArray(value.topLanguages) ||
    !value.topLanguages.every((language) => typeof language === "string") ||
    !isRecord(value.reposByName) ||
    !Array.isArray(value.recentEvents)
  ) {
    return false;
  }

  for (const [key, repo] of Object.entries(value.reposByName)) {
    if (
      !isRecord(repo) ||
      typeof repo.name !== "string" ||
      key !== repo.name.toLowerCase() ||
      typeof repo.fullName !== "string" ||
      repo.fullName.toLowerCase() !== `${GITHUB_USERNAME}/${repo.name}`.toLowerCase() ||
      typeof repo.htmlUrl !== "string" ||
      repo.htmlUrl.toLowerCase() !== `https://github.com/${GITHUB_USERNAME}/${repo.name}`.toLowerCase() ||
      !isNonNegativeInteger(repo.stars) ||
      !isNonNegativeInteger(repo.forks) ||
      (repo.language !== null && typeof repo.language !== "string") ||
      typeof repo.updatedAt !== "string" ||
      typeof repo.pushedAt !== "string"
    ) {
      return false;
    }
  }

  return value.recentEvents.every(
    (event) =>
      isRecord(event) &&
      typeof event.id === "string" &&
      typeof event.type === "string" &&
      typeof event.repoName === "string" &&
      typeof event.repoUrl === "string" &&
      event.repoUrl === `https://github.com/${event.repoName}` &&
      typeof event.createdAt === "string"
  );
}

async function readStoredGitHubSnapshot(): Promise<
  { snapshot: GitHubSnapshot; lastSyncedAt: string } | null
> {
  try {
    const row = await db.siteConfig.findUnique({
      where: { id: "primary" },
      select: { githubSnapshot: true, githubSyncedAt: true },
    });
    const storedSnapshot = row?.githubSnapshot;
    if (!row?.githubSyncedAt || !isValidStoredSnapshot(storedSnapshot)) {
      return null;
    }
    return {
      snapshot: {
        ...(storedSnapshot as StoredGitHubSnapshot),
        lastSyncedAt: row.githubSyncedAt.toISOString(),
      },
      lastSyncedAt: row.githubSyncedAt.toISOString(),
    };
  } catch {
    return null;
  }
}

async function writeStoredGitHubSnapshot(
  snapshot: GitHubSnapshot
): Promise<string | null> {
  const syncedAt = new Date().toISOString();
  try {
    const result = await db.siteConfig.updateMany({
      where: { id: "primary" },
      data: {
        githubSnapshot: snapshotToJson(snapshot),
        githubSyncedAt: new Date(syncedAt),
      },
    });
    return result.count > 0 ? syncedAt : null;
  } catch {
    return null;
  }
}

export async function resolveGitHubSnapshot(
  dependencies: GitHubSnapshotDependencies = {}
): Promise<GitHubSnapshot> {
  const liveResult = await (dependencies.fetchLive ?? fetchGitHubSnapshotFromApi)();
  if (liveResult.ok) {
    const persistedAt = await (dependencies.writeStored ?? writeStoredGitHubSnapshot)(
      liveResult.snapshot
    );
    return {
      ...liveResult.snapshot,
      lastSyncedAt: persistedAt ?? liveResult.snapshot.fetchedAt,
    };
  }

  const stored = await (dependencies.readStored ?? readStoredGitHubSnapshot)();
  if (stored) {
    return {
      ...stored.snapshot,
      status: "cached_fallback",
      lastSyncedAt: stored.lastSyncedAt,
      fallbackReason: liveResult.reason,
    };
  }

  return createUnavailableGitHubSnapshot(new Date().toISOString(), liveResult.reason);
}

/** Fetch live first, persist valid public data, and fall back to the last good DB snapshot. */
export async function fetchGitHubSnapshotUncached(): Promise<GitHubSnapshot> {
  return resolveGitHubSnapshot();
}

export const getGitHubSnapshot = unstable_cache(
  fetchGitHubSnapshotUncached,
  ["github-snapshot-v2"],
  {
    revalidate: 1800,
    tags: ["github-sync"],
  }
);
