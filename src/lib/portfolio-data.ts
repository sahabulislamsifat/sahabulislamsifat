import { revalidatePath, revalidateTag, unstable_cache } from "next/cache";
import { db } from "@/lib/db";
import {
  parseSiteConfigPayload,
  type SiteConfigPayload,
} from "@/lib/validations";

export const PORTFOLIO_CACHE_TAG = "portfolio" as const;

const PUBLIC_REVALIDATE_PATHS = [
  "/",
  "/work",
  "/story",
  "/resume",
  "/links",
  "/now",
] as const;

export const getLiveSiteConfig = unstable_cache(
  async (): Promise<{
    liveRevision: number;
    publishedAt: string;
    payload: SiteConfigPayload;
  }> => {
    const config = await db.siteConfig.findUnique({
      where: { id: "primary" },
      select: {
        liveRevision: true,
        publishedAt: true,
        livePayload: true,
      },
    });

    if (!config) {
      throw new Error(
        "Primary SiteConfig record not found. Run prisma/seed.ts first."
      );
    }

    return {
      liveRevision: config.liveRevision,
      publishedAt: config.publishedAt.toISOString(),
      payload: parseSiteConfigPayload(config.livePayload),
    };
  },
  ["portfolio-live-site-config"],
  { tags: [PORTFOLIO_CACHE_TAG] }
);

export const getPublishedProjects = unstable_cache(
  async () => {
    return db.project.findMany({
      where: { isPublished: true },
      orderBy: [{ sortOrder: "asc" }, { title: "asc" }],
      include: {
        coverMedia: {
          select: {
            id: true,
            url: true,
            width: true,
            height: true,
            altText: true,
          },
        },
      },
    });
  },
  ["portfolio-published-projects"],
  { tags: [PORTFOLIO_CACHE_TAG] }
);

export const getPublishedProjectBySlug = unstable_cache(
  async (slug: string) => {
    return db.project.findFirst({
      where: { slug, isPublished: true },
      include: {
        coverMedia: {
          select: {
            id: true,
            url: true,
            width: true,
            height: true,
            altText: true,
          },
        },
      },
    });
  },
  ["portfolio-published-project-by-slug"],
  { tags: [PORTFOLIO_CACHE_TAG] }
);

export const getExperiences = unstable_cache(
  async () => {
    return db.experience.findMany({
      orderBy: [{ sortOrder: "asc" }, { organization: "asc" }],
    });
  },
  ["portfolio-experiences"],
  { tags: [PORTFOLIO_CACHE_TAG] }
);

export const getCapabilities = unstable_cache(
  async () => {
    return db.capability.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    });
  },
  ["portfolio-capabilities"],
  { tags: [PORTFOLIO_CACHE_TAG] }
);

export const getStoryChapters = unstable_cache(
  async () => {
    return db.storyChapter.findMany({
      orderBy: { chapterNumber: "asc" },
    });
  },
  ["portfolio-story-chapters"],
  { tags: [PORTFOLIO_CACHE_TAG] }
);

export const getNowEntries = unstable_cache(
  async () => {
    return db.nowEntry.findMany({
      orderBy: [{ sortOrder: "asc" }, { title: "asc" }],
    });
  },
  ["portfolio-now-entries"],
  { tags: [PORTFOLIO_CACHE_TAG] }
);

export const getProfileLinks = unstable_cache(
  async () => {
    return db.profileLink.findMany({
      orderBy: [{ sortOrder: "asc" }, { label: "asc" }],
    });
  },
  ["portfolio-profile-links"],
  { tags: [PORTFOLIO_CACHE_TAG] }
);

/**
 * Invalidate Vercel / Next.js data and route caches immediately after atomic Publish.
 * Uses Next.js 16 `{ expire: 0 }` profile inside Route Handlers so the next request
 * renders fresh data rather than serving stale content.
 */
export function revalidatePortfolioCache(projectSlugs: string[] = []): void {
  revalidateTag(PORTFOLIO_CACHE_TAG, { expire: 0 });
  for (const path of PUBLIC_REVALIDATE_PATHS) {
    revalidatePath(path);
  }
  revalidatePath("/work/[slug]", "page");
  for (const slug of projectSlugs) {
    revalidatePath(`/work/${slug}`);
  }
}
