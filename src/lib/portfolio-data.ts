import { revalidatePath, revalidateTag, unstable_cache } from "next/cache";
import { db } from "@/lib/db";
import {
  parseSiteConfigPayload,
  type SiteConfigPayload,
} from "@/lib/validations";

export const PORTFOLIO_CACHE_TAG = "portfolio" as const;
const PORTFOLIO_CACHE_SCHEMA_VERSION = "v3" as const;
const FIELD_NOTE_CACHE_VERSION = "v3" as const;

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
  ["portfolio-live-site-config", PORTFOLIO_CACHE_SCHEMA_VERSION],
  { tags: [PORTFOLIO_CACHE_TAG] }
);

export const getPublishedProjects = unstable_cache(
  async () => {
    return db.project.findMany({
      where: { isPublished: true },
      orderBy: [{ sortOrder: "asc" }, { title: "asc" }],
      select: {
        id: true,
        slug: true,
        title: true,
        titleBn: true,
        tagline: true,
        taglineBn: true,
        overview: true,
        overviewBn: true,
        role: true,
        roleBn: true,
        category: true,
        productType: true,
        productTypeBn: true,
        statusLabel: true,
        statusLabelBn: true,
        previewVariant: true,
        liveUrl: true,
        repoUrl: true,
        techStack: true,
        layersTouched: true,
        featured: true,
        showInMobileShowcase: true,
        isPublished: true,
        coverImageUrl: true,
        galleryUrls: true,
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
  ["portfolio-published-projects", PORTFOLIO_CACHE_SCHEMA_VERSION],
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
  ["portfolio-published-project-by-slug", PORTFOLIO_CACHE_SCHEMA_VERSION],
  { tags: [PORTFOLIO_CACHE_TAG] }
);

export const getExperiences = unstable_cache(
  async () => {
    return db.experience.findMany({
      orderBy: [{ sortOrder: "asc" }, { organization: "asc" }],
    });
  },
  ["portfolio-experiences", PORTFOLIO_CACHE_SCHEMA_VERSION],
  { tags: [PORTFOLIO_CACHE_TAG] }
);

export const getCapabilities = unstable_cache(
  async () => {
    return db.capability.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    });
  },
  ["portfolio-capabilities", PORTFOLIO_CACHE_SCHEMA_VERSION],
  { tags: [PORTFOLIO_CACHE_TAG] }
);

export const getSkillTracks = unstable_cache(
  async () => {
    return db.skillTrack.findMany({
      where: { isVisible: true },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      include: {
        capabilities: {
          orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
        },
      },
    });
  },
  ["portfolio-skill-tracks", PORTFOLIO_CACHE_SCHEMA_VERSION],
  { tags: [PORTFOLIO_CACHE_TAG] }
);

export const getCertificates = unstable_cache(
  async () => {
    return db.certificate.findMany({
      where: { isVisible: true },
      orderBy: [{ sortOrder: "asc" }, { issuedLabel: "desc" }, { title: "asc" }],
      include: {
        previewMedia: {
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
  ["portfolio-certificates", PORTFOLIO_CACHE_SCHEMA_VERSION],
  { tags: [PORTFOLIO_CACHE_TAG] }
);

export const getVisibleCertificateCount = unstable_cache(
  async () => db.certificate.count({ where: { isVisible: true } }),
  ["portfolio-visible-certificate-count", PORTFOLIO_CACHE_SCHEMA_VERSION],
  { tags: [PORTFOLIO_CACHE_TAG] }
);

export const getStoryChapters = unstable_cache(
  async () => {
    return db.storyChapter.findMany({
      orderBy: { chapterNumber: "asc" },
    });
  },
  ["portfolio-story-chapters", PORTFOLIO_CACHE_SCHEMA_VERSION],
  { tags: [PORTFOLIO_CACHE_TAG] }
);

export const getNowEntries = unstable_cache(
  async () => {
    return db.nowEntry.findMany({
      orderBy: [{ sortOrder: "asc" }, { title: "asc" }],
    });
  },
  ["portfolio-now-entries", PORTFOLIO_CACHE_SCHEMA_VERSION],
  { tags: [PORTFOLIO_CACHE_TAG] }
);

export const getProfileLinks = unstable_cache(
  async () => {
    return db.profileLink.findMany({
      orderBy: [{ sortOrder: "asc" }, { label: "asc" }],
    });
  },
  ["portfolio-profile-links", PORTFOLIO_CACHE_SCHEMA_VERSION],
  { tags: [PORTFOLIO_CACHE_TAG] }
);

export const getPublishedFieldNotes = unstable_cache(
  async () => {
    const [notes, readTimes] = await Promise.all([
      db.fieldNote.findMany({
        ...buildPublishedFieldNoteQuery(),
        select: {
          slug: true,
          title: true,
          titleBn: true,
          summary: true,
          summaryBn: true,
          tags: true,
          coverImageUrl: true,
          publishedAt: true,
          updatedAt: true,
        },
      }),
      db.$queryRaw<
        Array<{
          slug: string;
          englishMinutes: number;
          bengaliMinutes: number;
        }>
      >`
        SELECT
          "slug",
          GREATEST(1, CEIL(COALESCE(array_length(regexp_split_to_array(NULLIF(BTRIM("bodyMd"), ''), '[[:space:]]+'), 1), 0) / 200.0))::int AS "englishMinutes",
          GREATEST(1, CEIL(COALESCE(array_length(regexp_split_to_array(NULLIF(BTRIM(COALESCE(NULLIF("bodyMdBn", ''), "bodyMd")), ''), '[[:space:]]+'), 1), 0) / 200.0))::int AS "bengaliMinutes"
        FROM "FieldNote"
        WHERE "isPublished" = true
      `,
    ]);
    const readTimeBySlug = new Map(
      readTimes.map((entry) => [
        entry.slug,
        { en: entry.englishMinutes, bn: entry.bengaliMinutes },
      ])
    );

    return notes.map((note) => ({
      ...note,
      readTimeMinutes: readTimeBySlug.get(note.slug) ?? { en: 1, bn: 1 },
    }));
  },
  [
    "portfolio-published-field-notes",
    PORTFOLIO_CACHE_SCHEMA_VERSION,
    FIELD_NOTE_CACHE_VERSION,
  ],
  { tags: [PORTFOLIO_CACHE_TAG] }
);

export function buildPublishedFieldNoteQuery() {
  return {
    where: { isPublished: true },
    orderBy: [{ publishedAt: "desc" as const }, { updatedAt: "desc" as const }],
  };
}

export const getPublishedFieldNoteCount = unstable_cache(
  async () => db.fieldNote.count({ where: { isPublished: true } }),
  ["portfolio-published-field-note-count", PORTFOLIO_CACHE_SCHEMA_VERSION],
  { tags: [PORTFOLIO_CACHE_TAG] }
);

export const getPublishedFieldNoteBySlug = unstable_cache(
  async (slug: string) =>
    db.fieldNote.findFirst({
      where: { slug, isPublished: true },
    }),
  [
    "portfolio-published-field-note-by-slug",
    PORTFOLIO_CACHE_SCHEMA_VERSION,
    FIELD_NOTE_CACHE_VERSION,
  ],
  { tags: [PORTFOLIO_CACHE_TAG] }
);

export const getPublishedVideoShowcases = unstable_cache(
  async () =>
    db.videoShowcase.findMany({
      where: { isVisible: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
      include: {
        posterMedia: {
          select: { url: true, width: true, height: true, altText: true },
        },
      },
    }),
  ["portfolio-visible-video-showcases", PORTFOLIO_CACHE_SCHEMA_VERSION],
  { tags: [PORTFOLIO_CACHE_TAG] }
);

/**
 * Invalidate Vercel / Next.js data and route caches immediately after atomic Publish.
 * Uses Next.js 16 `{ expire: 0 }` profile inside Route Handlers so the next request
 * renders fresh data rather than serving stale content.
 */
export function revalidatePortfolioCache(
  projectSlugs: string[] = [],
  noteSlugs: string[] = []
): void {
  revalidateTag(PORTFOLIO_CACHE_TAG, { expire: 0 });
  revalidatePath("/sitemap.xml");
  revalidatePath("/notes");
  for (const path of PUBLIC_REVALIDATE_PATHS) {
    revalidatePath(path);
  }
  revalidatePath("/work/[slug]", "page");
  for (const slug of projectSlugs) {
    revalidatePath(`/work/${slug}`);
  }
  revalidatePath("/notes/[slug]", "page");
  for (const slug of noteSlugs) {
    revalidatePath(`/notes/${slug}`);
  }
}
