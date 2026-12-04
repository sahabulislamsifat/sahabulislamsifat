import { resolveRenderableAvatarUrl } from "@/lib/avatar";
import { resolveProjectVisualUrl } from "@/lib/project-visuals";
import { isSafeImageUrl } from "@/lib/image-url";
import {
  serializeFieldNoteTimestamp,
  serializeNullableFieldNoteTimestamp,
} from "@/lib/field-note-publication";
import type {
  ChromeCapabilitySummary,
  ChromeNowSummary,
  ChromeProfileLinkSummary,
} from "@/lib/chrome-data";
import { isDatabaseConfigured } from "@/lib/db";
import { getPublicVisitorCount } from "@/lib/portfolio-metrics";
import type {
  HomeExperience,
  PublicSkillTrack,
} from "@/lib/home-data";
import {
  hasVisibleCertificates,
  resolveCertificatePreviewMedia,
  type PublicCertificate,
} from "@/lib/certificates";
import {
  getCapabilities,
  getCertificates,
  getExperiences,
  getLiveSiteConfig,
  getNowEntries,
  getProfileLinks,
  getPublishedFieldNoteBySlug,
  getPublishedFieldNotes,
  getPublishedProjectBySlug,
  getPublishedProjects,
  getPublishedVideoShowcases,
  getSkillTracks,
  getStoryChapters,
} from "@/lib/portfolio-data";
import {
  normalizePreviewVariant,
  type PreviewVariant,
  type ProjectCategory,
} from "@/lib/project-meta";
import type { SiteConfigPayload } from "@/lib/validations";
import {
  VERIFIED_CAPABILITIES,
  VERIFIED_EXPERIENCES,
  VERIFIED_NOW_ENTRIES,
  VERIFIED_PROFILE_LINKS,
  VERIFIED_PROJECTS,
  VERIFIED_SITE_CONFIG,
  VERIFIED_SKILL_TRACKS,
  VERIFIED_STORY_CHAPTERS,
} from "@/lib/verified-baseline";

export {
  hasVisibleCertificates,
  resolveCertificatePreviewMedia,
  type PublicCertificate,
  type PublicSkillTrack,
};

export interface PublicCoverMedia {
  url: string;
  width: number | null;
  height: number | null;
  altText: string | null;
}

export interface PublicProject {
  slug: string;
  title: string;
  titleBn?: string | null;
  tagline: string;
  taglineBn?: string | null;
  overview: string;
  overviewBn?: string | null;
  role: string;
  roleBn?: string | null;
  category: ProjectCategory;
  productType: string;
  productTypeBn?: string | null;
  statusLabel: string;
  statusLabelBn?: string | null;
  previewVariant: PreviewVariant;
  liveUrl: string | null;
  repoUrl: string | null;
  techStack: string[];
  layersTouched: string[];
  caseStudyMd?: string;
  caseStudyMdBn?: string | null;
  featured: boolean;
  showInMobileShowcase: boolean;
  coverImageUrl: string | null;
  galleryUrls: string[];
  coverMedia: PublicCoverMedia | null;
  resolvedVisualUrl: string | null;
}

export type PublicProjectDetail = PublicProject & {
  caseStudyMd: string;
};

export interface PublicStoryChapter {
  chapterNumber: number;
  eyebrow: string;
  eyebrowBn?: string | null;
  title: string;
  titleBn?: string | null;
  bodyMd: string;
  bodyMdBn?: string | null;
  takeawayLabel: string;
  takeawayLabelBn?: string | null;
  takeawayQuote: string;
  takeawayQuoteBn?: string | null;
}

export interface PublicNowEntry extends ChromeNowSummary {
  updatedAt: string;
}

export interface PublicProfileLink extends ChromeProfileLinkSummary {
  featured: boolean;
}

export interface PublicFieldNote {
  slug: string;
  title: string;
  titleBn?: string | null;
  summary: string;
  summaryBn?: string | null;
  bodyMd: string;
  bodyMdBn?: string | null;
  readTimeMinutes: { en: number; bn: number };
  coverImageUrl: string | null;
  tags: string[];
  publishedAt: string | null;
  updatedAt: string;
}

export type PublicFieldNoteSummary = Omit<
  PublicFieldNote,
  "bodyMd" | "bodyMdBn"
>;

export interface PublicVideoShowcase {
  id: string;
  slug: string;
  title: string;
  titleBn: string | null;
  caption: string;
  captionBn: string | null;
  category: string;
  categoryBn: string | null;
  sourceType: string;
  videoUrl: string;
  durationLabel: string | null;
  posterUrl: string | null;
  posterAlt: string | null;
  projectSlug: string | null;
  showOnProjectCaseStudy: boolean;
  showOnWorkDemos: boolean;
  showOnStory: boolean;
  sortOrder: number;
}

async function loadVisibleVideosSafe(): Promise<PublicVideoShowcase[]> {
  if (!isDatabaseConfigured()) return [];
  try {
    const videos = await getPublishedVideoShowcases();
    return videos.map((video) => ({
      id: video.id,
      slug: video.slug,
      title: video.title,
      titleBn: video.titleBn,
      caption: video.caption,
      captionBn: video.captionBn,
      category: video.category,
      categoryBn: video.categoryBn,
      sourceType: video.sourceType,
      videoUrl: video.videoUrl,
      durationLabel: video.durationLabel,
      posterUrl: video.posterMedia?.url ?? video.posterUrl,
      posterAlt: video.posterMedia?.altText ?? video.title,
      projectSlug: video.projectSlug,
      showOnProjectCaseStudy: video.showOnProjectCaseStudy,
      showOnWorkDemos: video.showOnWorkDemos,
      showOnStory: video.showOnStory,
      sortOrder: video.sortOrder,
    }));
  } catch {
    return [];
  }
}

function getFallbackProjects(): PublicProject[] {
  return VERIFIED_PROJECTS.map((project) => ({
    slug: project.slug,
    title: project.title,
    titleBn: project.titleBn ?? null,
    tagline: project.tagline,
    taglineBn: project.taglineBn ?? null,
    overview: project.overview,
    overviewBn: project.overviewBn ?? null,
    role: project.role,
    roleBn: project.roleBn ?? null,
    category: project.category,
    productType: project.productType,
    productTypeBn: project.productTypeBn ?? null,
    statusLabel: project.statusLabel,
    statusLabelBn: project.statusLabelBn ?? null,
    previewVariant: project.previewVariant,
    liveUrl: project.liveUrl ?? null,
    repoUrl: project.repoUrl ?? null,
    techStack: [...project.techStack],
    layersTouched: [...project.layersTouched],
    caseStudyMd: project.caseStudyMd,
    caseStudyMdBn: project.caseStudyMdBn ?? null,
    featured: project.featured,
    showInMobileShowcase: project.showInMobileShowcase,
    coverImageUrl: null,
    galleryUrls: [],
    coverMedia: null,
    resolvedVisualUrl: resolveProjectVisualUrl(project.slug, null, null),
  }));
}

function getFallbackExperiences(): HomeExperience[] {
  return VERIFIED_EXPERIENCES.map((exp) => ({
    id: exp.id,
    organization: exp.organization,
    organizationBn: exp.organizationBn ?? null,
    role: exp.role,
    roleBn: exp.roleBn ?? null,
    location: exp.location ?? null,
    locationBn: exp.locationBn ?? null,
    periodLabel: exp.periodLabel,
    periodLabelBn: exp.periodLabelBn ?? null,
    summary: exp.summary,
    summaryBn: exp.summaryBn ?? null,
    highlights: [...exp.highlights],
    highlightsBn: exp.highlightsBn ? [...exp.highlightsBn] : [],
    techStack: [...exp.techStack],
    layersTouched: [...exp.layersTouched],
    isCurrent: exp.isCurrent,
  }));
}

function getFallbackCapabilities(): ChromeCapabilitySummary[] {
  return VERIFIED_CAPABILITIES.map((cap) => ({
    name: cap.name,
    nameBn: cap.nameBn ?? null,
    tier: cap.tier,
    category: cap.category,
    categoryBn: cap.categoryBn ?? null,
  }));
}

function getFallbackSkillTracks(): PublicSkillTrack[] {
  return VERIFIED_SKILL_TRACKS.map((track) => ({
    id: track.id,
    slug: track.slug,
    name: track.name,
    nameBn: track.nameBn ?? null,
    description: track.description,
    descriptionBn: track.descriptionBn ?? null,
    iconKey: track.iconKey,
    capabilities: VERIFIED_CAPABILITIES.filter(
      (cap) => cap.trackId === track.id
    ).map((cap) => ({
      name: cap.name,
      nameBn: cap.nameBn ?? null,
      tier: cap.tier,
      category: cap.category,
      categoryBn: cap.categoryBn ?? null,
    })),
  }));
}

function mapCertificateRow(
  row: Awaited<ReturnType<typeof getCertificates>>[number]
): PublicCertificate {
  return {
    id: row.id,
    title: row.title,
    titleBn: row.titleBn,
    issuer: row.issuer,
    issuerBn: row.issuerBn,
    issuedLabel: row.issuedLabel,
    issuedLabelBn: row.issuedLabelBn,
    category: row.category,
    summary: row.summary,
    summaryBn: row.summaryBn,
    driveUrl: row.driveUrl,
    driveFileId: row.driveFileId,
    previewImageUrl: row.previewMedia?.url ?? null,
    previewMediaAlt: row.previewMedia?.altText ?? null,
  };
}

function getFallbackChapters(): PublicStoryChapter[] {
  return VERIFIED_STORY_CHAPTERS.map((chapter) => ({
    chapterNumber: chapter.chapterNumber,
    eyebrow: chapter.eyebrow,
    eyebrowBn: chapter.eyebrowBn ?? null,
    title: chapter.title,
    titleBn: chapter.titleBn ?? null,
    bodyMd: chapter.bodyMd,
    bodyMdBn: chapter.bodyMdBn ?? null,
    takeawayLabel: chapter.takeawayLabel,
    takeawayLabelBn: chapter.takeawayLabelBn ?? null,
    takeawayQuote: chapter.takeawayQuote,
    takeawayQuoteBn: chapter.takeawayQuoteBn ?? null,
  }));
}

function getFallbackNowEntries(): PublicNowEntry[] {
  return VERIFIED_NOW_ENTRIES.map((entry) => ({
    bucket: entry.bucket,
    title: entry.title,
    titleBn: entry.titleBn ?? null,
    detail: entry.detail,
    detailBn: entry.detailBn ?? null,
    updatedAt: "2026-11-30T00:00:00.000Z",
  }));
}

function getFallbackProfileLinks(): PublicProfileLink[] {
  return VERIFIED_PROFILE_LINKS.map((link) => ({
    label: link.label,
    labelBn: link.labelBn ?? null,
    handle: link.handle,
    description: link.description,
    descriptionBn: link.descriptionBn ?? null,
    url: link.url,
    category: link.category,
    iconKey: link.iconKey,
    featured: link.featured,
  }));
}

function withSafeAvatar(siteConfig: SiteConfigPayload): SiteConfigPayload {
  return {
    ...siteConfig,
    identity: {
      ...siteConfig.identity,
      avatarUrl: resolveRenderableAvatarUrl(siteConfig.identity.avatarUrl),
    },
  };
}

async function loadSiteConfigSafe(): Promise<{
  payload: SiteConfigPayload;
  publishedAt: string;
}> {
  if (!isDatabaseConfigured()) {
    return {
      payload: withSafeAvatar(VERIFIED_SITE_CONFIG),
      publishedAt: "2026-11-30T00:00:00.000Z",
    };
  }

  try {
    const config = await getLiveSiteConfig();
    return {
      payload: withSafeAvatar(config.payload),
      publishedAt: config.publishedAt,
    };
  } catch {
    return {
      payload: withSafeAvatar(VERIFIED_SITE_CONFIG),
      publishedAt: "2026-11-30T00:00:00.000Z",
    };
  }
}

export async function loadPublishedProjectsSafe(): Promise<PublicProject[]> {
  if (!isDatabaseConfigured()) {
    return getFallbackProjects();
  }

  try {
    const projects = await getPublishedProjects();
    if (projects.length === 0) {
      return getFallbackProjects();
    }

    return projects.map((project) => ({
      slug: project.slug,
      title: project.title,
      titleBn: project.titleBn,
      tagline: project.tagline,
      taglineBn: project.taglineBn,
      overview: project.overview,
      overviewBn: project.overviewBn,
      role: project.role,
      roleBn: project.roleBn,
      category: project.category,
      productType: project.productType || "Web Application",
      productTypeBn: project.productTypeBn,
      statusLabel: project.statusLabel,
      statusLabelBn: project.statusLabelBn,
      previewVariant: normalizePreviewVariant(project.previewVariant),
      liveUrl: project.liveUrl,
      repoUrl: project.repoUrl,
      techStack: project.techStack,
      layersTouched: project.layersTouched,
      featured: project.featured,
      showInMobileShowcase: project.showInMobileShowcase,
      coverImageUrl: project.coverImageUrl && isSafeImageUrl(project.coverImageUrl)
        ? project.coverImageUrl
        : null,
      galleryUrls: project.galleryUrls.filter(isSafeImageUrl),
      coverMedia: project.coverMedia
        ? {
            url: project.coverMedia.url,
            width: project.coverMedia.width,
            height: project.coverMedia.height,
            altText: project.coverMedia.altText,
          }
        : null,
      resolvedVisualUrl: resolveProjectVisualUrl(
        project.slug,
        project.coverImageUrl,
        project.coverMedia?.url
      ),
    }));
  } catch {
    return getFallbackProjects();
  }
}

export async function getWorkIndexData(): Promise<{
  siteConfig: SiteConfigPayload;
  projects: PublicProject[];
  videos: PublicVideoShowcase[];
}> {
  const [{ payload }, projects, videos] = await Promise.all([
    loadSiteConfigSafe(),
    loadPublishedProjectsSafe(),
    loadVisibleVideosSafe(),
  ]);

  return { siteConfig: payload, projects, videos: videos.filter((video) => video.showOnWorkDemos) };
}

export async function getProjectVideos(slug: string): Promise<PublicVideoShowcase[]> {
  const videos = await loadVisibleVideosSafe();
  return videos.filter((video) => video.showOnProjectCaseStudy && video.projectSlug === slug);
}

export async function getProjectStaticSlugs(): Promise<string[]> {
  const projects = await loadPublishedProjectsSafe();
  return projects.map((project) => project.slug);
}

export async function getProjectDetailBySlug(slug: string): Promise<{
  project: PublicProjectDetail;
  previousProject: {
    slug: string;
    title: string;
    titleBn?: string | null;
    category: ProjectCategory;
  } | null;
  nextProject: {
    slug: string;
    title: string;
    titleBn?: string | null;
    category: ProjectCategory;
  } | null;
  videos: PublicVideoShowcase[];
} | null> {
  const [projects, projectRecord, videos] = await Promise.all([
    loadPublishedProjectsSafe(),
    isDatabaseConfigured()
      ? getPublishedProjectBySlug(slug).catch(() => null)
      : Promise.resolve(null),
    getProjectVideos(slug),
  ]);
  const currentIndex = projects.findIndex((item) => item.slug === slug);
  if (currentIndex === -1) {
    return null;
  }

  const summary = projects[currentIndex]!;
  const project: PublicProjectDetail = {
    ...summary,
    caseStudyMd: projectRecord?.caseStudyMd ?? summary.caseStudyMd ?? "",
    caseStudyMdBn: projectRecord?.caseStudyMdBn ?? summary.caseStudyMdBn ?? null,
  };
  const prev = currentIndex > 0 ? projects[currentIndex - 1] : null;
  const next =
    currentIndex < projects.length - 1 ? projects[currentIndex + 1] : null;

  return {
    project,
    previousProject: prev
      ? {
          slug: prev.slug,
          title: prev.title,
          titleBn: prev.titleBn,
          category: prev.category,
        }
      : null,
    nextProject: next
      ? {
          slug: next.slug,
          title: next.title,
          titleBn: next.titleBn,
          category: next.category,
        }
      : null,
    videos,
  };
}

export async function getStoryPageData(): Promise<{
  siteConfig: SiteConfigPayload;
  chapters: PublicStoryChapter[];
  capabilities: ChromeCapabilitySummary[];
  skillTracks: PublicSkillTrack[];
  certificates: PublicCertificate[];
  videos: PublicVideoShowcase[];
}> {
  const configPromise = loadSiteConfigSafe();

  if (!isDatabaseConfigured()) {
    const { payload } = await configPromise;
    return {
      siteConfig: payload,
      chapters: getFallbackChapters(),
      capabilities: getFallbackCapabilities(),
      skillTracks: getFallbackSkillTracks(),
      certificates: [],
      videos: [],
    };
  }

  try {
    const [
      { payload },
      chapters,
      capabilities,
      skillTracks,
      certificates,
      videos,
    ] = await Promise.all([
      configPromise,
      getStoryChapters(),
      getCapabilities(),
      getSkillTracks(),
      getCertificates(),
      loadVisibleVideosSafe(),
    ]);

    return {
      siteConfig: payload,
      chapters:
        chapters.length > 0
          ? chapters.map((chapter) => ({
              chapterNumber: chapter.chapterNumber,
              eyebrow: chapter.eyebrow,
              eyebrowBn: chapter.eyebrowBn,
              title: chapter.title,
              titleBn: chapter.titleBn,
              bodyMd: chapter.bodyMd,
              bodyMdBn: chapter.bodyMdBn,
              takeawayLabel: chapter.takeawayLabel,
              takeawayLabelBn: chapter.takeawayLabelBn,
              takeawayQuote: chapter.takeawayQuote,
              takeawayQuoteBn: chapter.takeawayQuoteBn,
            }))
          : getFallbackChapters(),
      capabilities:
        capabilities.length > 0
          ? capabilities.map((cap) => ({
              name: cap.name,
              nameBn: cap.nameBn,
              tier: cap.tier,
              category: cap.category,
              categoryBn: cap.categoryBn,
            }))
          : getFallbackCapabilities(),
      skillTracks:
        skillTracks.length > 0
          ? skillTracks.map((track) => ({
              id: track.id,
              slug: track.slug,
              name: track.name,
              nameBn: track.nameBn,
              description: track.description,
              descriptionBn: track.descriptionBn,
              iconKey: track.iconKey,
              capabilities: track.capabilities.map((cap) => ({
                name: cap.name,
                nameBn: cap.nameBn,
                tier: cap.tier,
                category: cap.category,
                categoryBn: cap.categoryBn,
              })),
            }))
          : getFallbackSkillTracks(),
      certificates: certificates.map(mapCertificateRow),
      videos: videos.filter((video) => video.showOnStory),
    };
  } catch {
    const { payload } = await configPromise;
    return {
      siteConfig: payload,
      chapters: getFallbackChapters(),
      capabilities: getFallbackCapabilities(),
      skillTracks: getFallbackSkillTracks(),
      certificates: [],
      videos: [],
    };
  }
}

export async function getResumePageData(): Promise<{
  siteConfig: SiteConfigPayload;
  experiences: HomeExperience[];
  projects: PublicProject[];
  capabilities: ChromeCapabilitySummary[];
  skillTracks: PublicSkillTrack[];
  certificates: PublicCertificate[];
  profileLinks: PublicProfileLink[];
}> {
  const [{ payload }, projects] = await Promise.all([
    loadSiteConfigSafe(),
    loadPublishedProjectsSafe(),
  ]);

  if (!isDatabaseConfigured()) {
    return {
      siteConfig: payload,
      experiences: getFallbackExperiences(),
      projects,
      capabilities: getFallbackCapabilities(),
      skillTracks: getFallbackSkillTracks(),
      certificates: [],
      profileLinks: getFallbackProfileLinks(),
    };
  }

  try {
    const [experiences, capabilities, skillTracks, certificates, profileLinks] =
      await Promise.all([
        getExperiences(),
        getCapabilities(),
        getSkillTracks(),
        getCertificates(),
        getProfileLinks(),
      ]);

    const resumeExperiences = experiences.filter((exp) => exp.showOnResume);

    return {
      siteConfig: payload,
      experiences:
        resumeExperiences.length > 0
          ? resumeExperiences.map((exp) => ({
              id: exp.id,
              organization: exp.organization,
              organizationBn: exp.organizationBn,
              role: exp.role,
              roleBn: exp.roleBn,
              location: exp.location,
              locationBn: exp.locationBn,
              periodLabel: exp.periodLabel,
              periodLabelBn: exp.periodLabelBn,
              summary: exp.summary,
              summaryBn: exp.summaryBn,
              highlights: exp.highlights,
              highlightsBn: exp.highlightsBn,
              techStack: exp.techStack,
              layersTouched: exp.layersTouched,
              isCurrent: exp.isCurrent,
            }))
          : getFallbackExperiences(),
      projects,
      capabilities:
        capabilities.length > 0
          ? capabilities.map((cap) => ({
              name: cap.name,
              nameBn: cap.nameBn,
              tier: cap.tier,
              category: cap.category,
              categoryBn: cap.categoryBn,
            }))
          : getFallbackCapabilities(),
      skillTracks:
        skillTracks.length > 0
          ? skillTracks.map((track) => ({
              id: track.id,
              slug: track.slug,
              name: track.name,
              nameBn: track.nameBn,
              description: track.description,
              descriptionBn: track.descriptionBn,
              iconKey: track.iconKey,
              capabilities: track.capabilities.map((cap) => ({
                name: cap.name,
                nameBn: cap.nameBn,
                tier: cap.tier,
                category: cap.category,
                categoryBn: cap.categoryBn,
              })),
            }))
          : getFallbackSkillTracks(),
      certificates: certificates.map(mapCertificateRow),
      profileLinks:
        profileLinks.length > 0
          ? profileLinks.map((link) => ({
              label: link.label,
              labelBn: link.labelBn,
              handle: link.handle,
              description: link.description,
              descriptionBn: link.descriptionBn,
              url: link.url,
              category: link.category,
              iconKey: link.iconKey,
              featured: link.featured,
            }))
          : getFallbackProfileLinks(),
    };
  } catch {
    return {
      siteConfig: payload,
      experiences: getFallbackExperiences(),
      projects,
      capabilities: getFallbackCapabilities(),
      skillTracks: getFallbackSkillTracks(),
      certificates: [],
      profileLinks: getFallbackProfileLinks(),
    };
  }
}

export async function getLinksPageData(): Promise<{
  siteConfig: SiteConfigPayload;
  profileLinks: PublicProfileLink[];
  visitorCount: number;
}> {
  const configPromise = loadSiteConfigSafe();

  if (!isDatabaseConfigured()) {
    const { payload } = await configPromise;
    return {
      siteConfig: payload,
      profileLinks: getFallbackProfileLinks(),
      visitorCount: 0,
    };
  }

  const visitorCountPromise = getPublicVisitorCount();

  try {
    const [{ payload }, profileLinks, visitorCount] = await Promise.all([
      configPromise,
      getProfileLinks(),
      visitorCountPromise,
    ]);
    return {
      siteConfig: payload,
      visitorCount,
      profileLinks:
        profileLinks.length > 0
          ? profileLinks.map((link) => ({
              label: link.label,
              labelBn: link.labelBn,
              handle: link.handle,
              description: link.description,
              descriptionBn: link.descriptionBn,
              url: link.url,
              category: link.category,
              iconKey: link.iconKey,
              featured: link.featured,
            }))
          : getFallbackProfileLinks(),
    };
  } catch {
    const [{ payload }, visitorCount] = await Promise.all([
      configPromise,
      visitorCountPromise,
    ]);
    return {
      siteConfig: payload,
      profileLinks: getFallbackProfileLinks(),
      visitorCount,
    };
  }
}

export async function getNowPageData(): Promise<{
  siteConfig: SiteConfigPayload;
  publishedAt: string;
  entries: PublicNowEntry[];
  visitorCount: number;
}> {
  const configPromise = loadSiteConfigSafe();

  if (!isDatabaseConfigured()) {
    const { payload, publishedAt } = await configPromise;
    return {
      siteConfig: payload,
      publishedAt,
      entries: getFallbackNowEntries(),
      visitorCount: 0,
    };
  }

  const visitorCountPromise = getPublicVisitorCount();

  try {
    const [{ payload, publishedAt }, entries, visitorCount] = await Promise.all([
      configPromise,
      getNowEntries(),
      visitorCountPromise,
    ]);
    return {
      siteConfig: payload,
      publishedAt,
      visitorCount,
      entries:
        entries.length > 0
          ? entries.map((entry) => ({
              bucket: entry.bucket,
              title: entry.title,
              titleBn: entry.titleBn,
              detail: entry.detail,
              detailBn: entry.detailBn,
              updatedAt: entry.updatedAt.toISOString(),
            }))
          : getFallbackNowEntries(),
    };
  } catch {
    const [{ payload, publishedAt }, visitorCount] = await Promise.all([
      configPromise,
      visitorCountPromise,
    ]);
    return {
      siteConfig: payload,
      publishedAt,
      entries: getFallbackNowEntries(),
      visitorCount,
    };
  }
}

export async function getPublishedFieldNotesSafe(): Promise<{
  siteConfig: SiteConfigPayload;
  notes: PublicFieldNoteSummary[];
}> {
  const configPromise = loadSiteConfigSafe();

  if (!isDatabaseConfigured()) {
    const { payload } = await configPromise;
    return {
      siteConfig: payload,
      notes: [],
    };
  }

  try {
    const [{ payload }, notes] = await Promise.all([
      configPromise,
      getPublishedFieldNotes(),
    ]);
    return {
      siteConfig: payload,
      notes: notes.map((note) => ({
        slug: note.slug,
        title: note.title,
        titleBn: note.titleBn,
        summary: note.summary,
        summaryBn: note.summaryBn,
        readTimeMinutes: note.readTimeMinutes,
        coverImageUrl: note.coverImageUrl && isSafeImageUrl(note.coverImageUrl)
          ? note.coverImageUrl
          : null,
        tags: note.tags,
          publishedAt: serializeNullableFieldNoteTimestamp(note.publishedAt),
          updatedAt: serializeFieldNoteTimestamp(note.updatedAt),
      })),
    };
  } catch (error) {
    if (process.env.NODE_ENV !== "test") {
      console.error("[public:field-notes] Published note query failed", error);
    }
    return { siteConfig: (await configPromise).payload, notes: [] };
  }
}

function estimateReadMinutes(markdown: string): number {
  const words = markdown.trim().split(/\s+/u).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

export async function getFieldNoteBySlugSafe(slug: string): Promise<{
  siteConfig: SiteConfigPayload;
  note: PublicFieldNote;
} | null> {
  const configPromise = loadSiteConfigSafe();

  if (!isDatabaseConfigured()) {
    return null;
  }

  try {
    const [{ payload }, note] = await Promise.all([
      configPromise,
      getPublishedFieldNoteBySlug(slug),
    ]);
    if (!note) {
      return null;
    }

    return {
      siteConfig: payload,
      note: {
        slug: note.slug,
        title: note.title,
        titleBn: note.titleBn,
        summary: note.summary,
        summaryBn: note.summaryBn,
        bodyMd: note.bodyMd,
        bodyMdBn: note.bodyMdBn,
        readTimeMinutes: {
          en: estimateReadMinutes(note.bodyMd),
          bn: estimateReadMinutes(note.bodyMdBn || note.bodyMd),
        },
        coverImageUrl: note.coverImageUrl && isSafeImageUrl(note.coverImageUrl)
          ? note.coverImageUrl
          : null,
        tags: note.tags,
          publishedAt: serializeNullableFieldNoteTimestamp(note.publishedAt),
          updatedAt: serializeFieldNoteTimestamp(note.updatedAt),
      },
    };
  } catch (error) {
    if (process.env.NODE_ENV !== "test") {
      console.error("[public:field-notes] Note detail query failed", error);
    }
    return null;
  }
}

export async function getFieldNoteStaticSlugs(): Promise<string[]> {
  if (!isDatabaseConfigured()) {
    return [];
  }

  try {
    const notes = await getPublishedFieldNotes();
    return notes.map((note) => note.slug);
  } catch (error) {
    if (process.env.NODE_ENV !== "test") {
      console.error("[public:field-notes] Sitemap slug query failed", error);
    }
    return [];
  }
}
