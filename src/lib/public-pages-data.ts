import type {
  ChromeCapabilitySummary,
  ChromeNowSummary,
  ChromeProfileLinkSummary,
} from "@/lib/chrome-data";
import { isDatabaseConfigured } from "@/lib/db";
import type { HomeExperience } from "@/lib/home-data";
import {
  getCapabilities,
  getExperiences,
  getLiveSiteConfig,
  getNowEntries,
  getProfileLinks,
  getPublishedProjects,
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
  VERIFIED_STORY_CHAPTERS,
} from "@/lib/verified-baseline";

export interface PublicCoverMedia {
  url: string;
  width: number | null;
  height: number | null;
  altText: string | null;
}

export interface PublicProject {
  slug: string;
  title: string;
  tagline: string;
  overview: string;
  role: string;
  category: ProjectCategory;
  statusLabel: string;
  previewVariant: PreviewVariant;
  liveUrl: string | null;
  repoUrl: string | null;
  techStack: string[];
  layersTouched: string[];
  caseStudyMd: string;
  featured: boolean;
  coverMedia: PublicCoverMedia | null;
}

export interface PublicStoryChapter {
  chapterNumber: number;
  eyebrow: string;
  title: string;
  bodyMd: string;
  takeawayLabel: string;
  takeawayQuote: string;
}

export interface PublicNowEntry extends ChromeNowSummary {
  updatedAt: string;
}

export interface PublicProfileLink extends ChromeProfileLinkSummary {
  featured: boolean;
}

function getFallbackProjects(): PublicProject[] {
  return VERIFIED_PROJECTS.map((project) => ({
    slug: project.slug,
    title: project.title,
    tagline: project.tagline,
    overview: project.overview,
    role: project.role,
    category: project.category,
    statusLabel: project.statusLabel,
    previewVariant: project.previewVariant,
    liveUrl: project.liveUrl ?? null,
    repoUrl: project.repoUrl ?? null,
    techStack: [...project.techStack],
    layersTouched: [...project.layersTouched],
    caseStudyMd: project.caseStudyMd,
    featured: project.featured,
    coverMedia: null,
  }));
}

function getFallbackExperiences(): HomeExperience[] {
  return VERIFIED_EXPERIENCES.map((exp) => ({
    id: exp.id,
    organization: exp.organization,
    role: exp.role,
    location: exp.location ?? null,
    periodLabel: exp.periodLabel,
    summary: exp.summary,
    highlights: [...exp.highlights],
    techStack: [...exp.techStack],
    layersTouched: [...exp.layersTouched],
    isCurrent: exp.isCurrent,
  }));
}

function getFallbackCapabilities(): ChromeCapabilitySummary[] {
  return VERIFIED_CAPABILITIES.map((cap) => ({
    name: cap.name,
    tier: cap.tier,
    category: cap.category,
  }));
}

function getFallbackChapters(): PublicStoryChapter[] {
  return VERIFIED_STORY_CHAPTERS.map((chapter) => ({
    chapterNumber: chapter.chapterNumber,
    eyebrow: chapter.eyebrow,
    title: chapter.title,
    bodyMd: chapter.bodyMd,
    takeawayLabel: chapter.takeawayLabel,
    takeawayQuote: chapter.takeawayQuote,
  }));
}

function getFallbackNowEntries(): PublicNowEntry[] {
  return VERIFIED_NOW_ENTRIES.map((entry) => ({
    bucket: entry.bucket,
    title: entry.title,
    detail: entry.detail,
    updatedAt: "2026-11-30T00:00:00.000Z",
  }));
}

function getFallbackProfileLinks(): PublicProfileLink[] {
  return VERIFIED_PROFILE_LINKS.map((link) => ({
    label: link.label,
    handle: link.handle,
    description: link.description,
    url: link.url,
    category: link.category,
    iconKey: link.iconKey,
    featured: link.featured,
  }));
}

async function loadSiteConfigSafe(): Promise<{
  payload: SiteConfigPayload;
  publishedAt: string;
}> {
  if (!isDatabaseConfigured()) {
    return {
      payload: VERIFIED_SITE_CONFIG,
      publishedAt: "2026-11-30T00:00:00.000Z",
    };
  }

  try {
    const config = await getLiveSiteConfig();
    return {
      payload: config.payload,
      publishedAt: config.publishedAt,
    };
  } catch {
    return {
      payload: VERIFIED_SITE_CONFIG,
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
      tagline: project.tagline,
      overview: project.overview,
      role: project.role,
      category: project.category,
      statusLabel: project.statusLabel,
      previewVariant: normalizePreviewVariant(project.previewVariant),
      liveUrl: project.liveUrl,
      repoUrl: project.repoUrl,
      techStack: project.techStack,
      layersTouched: project.layersTouched,
      caseStudyMd: project.caseStudyMd,
      featured: project.featured,
      coverMedia: project.coverMedia
        ? {
            url: project.coverMedia.url,
            width: project.coverMedia.width,
            height: project.coverMedia.height,
            altText: project.coverMedia.altText,
          }
        : null,
    }));
  } catch {
    return getFallbackProjects();
  }
}

export async function getWorkIndexData(): Promise<{
  siteConfig: SiteConfigPayload;
  projects: PublicProject[];
}> {
  const [{ payload }, projects] = await Promise.all([
    loadSiteConfigSafe(),
    loadPublishedProjectsSafe(),
  ]);

  return { siteConfig: payload, projects };
}

export async function getProjectStaticSlugs(): Promise<string[]> {
  const projects = await loadPublishedProjectsSafe();
  return projects.map((project) => project.slug);
}

export async function getProjectDetailBySlug(slug: string): Promise<{
  project: PublicProject;
  previousProject: { slug: string; title: string; category: ProjectCategory } | null;
  nextProject: { slug: string; title: string; category: ProjectCategory } | null;
} | null> {
  const projects = await loadPublishedProjectsSafe();
  const currentIndex = projects.findIndex((item) => item.slug === slug);
  if (currentIndex === -1) {
    return null;
  }

  const prev = currentIndex > 0 ? projects[currentIndex - 1] : null;
  const next =
    currentIndex < projects.length - 1 ? projects[currentIndex + 1] : null;

  return {
    project: projects[currentIndex],
    previousProject: prev
      ? { slug: prev.slug, title: prev.title, category: prev.category }
      : null,
    nextProject: next
      ? { slug: next.slug, title: next.title, category: next.category }
      : null,
  };
}

export async function getStoryPageData(): Promise<{
  siteConfig: SiteConfigPayload;
  chapters: PublicStoryChapter[];
  capabilities: ChromeCapabilitySummary[];
}> {
  const { payload } = await loadSiteConfigSafe();

  if (!isDatabaseConfigured()) {
    return {
      siteConfig: payload,
      chapters: getFallbackChapters(),
      capabilities: getFallbackCapabilities(),
    };
  }

  try {
    const [chapters, capabilities] = await Promise.all([
      getStoryChapters(),
      getCapabilities(),
    ]);

    return {
      siteConfig: payload,
      chapters:
        chapters.length > 0
          ? chapters.map((chapter) => ({
              chapterNumber: chapter.chapterNumber,
              eyebrow: chapter.eyebrow,
              title: chapter.title,
              bodyMd: chapter.bodyMd,
              takeawayLabel: chapter.takeawayLabel,
              takeawayQuote: chapter.takeawayQuote,
            }))
          : getFallbackChapters(),
      capabilities:
        capabilities.length > 0
          ? capabilities.map((cap) => ({
              name: cap.name,
              tier: cap.tier,
              category: cap.category,
            }))
          : getFallbackCapabilities(),
    };
  } catch {
    return {
      siteConfig: payload,
      chapters: getFallbackChapters(),
      capabilities: getFallbackCapabilities(),
    };
  }
}

export async function getResumePageData(): Promise<{
  siteConfig: SiteConfigPayload;
  experiences: HomeExperience[];
  projects: PublicProject[];
  capabilities: ChromeCapabilitySummary[];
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
      profileLinks: getFallbackProfileLinks(),
    };
  }

  try {
    const [experiences, capabilities, profileLinks] = await Promise.all([
      getExperiences(),
      getCapabilities(),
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
              role: exp.role,
              location: exp.location,
              periodLabel: exp.periodLabel,
              summary: exp.summary,
              highlights: exp.highlights,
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
              tier: cap.tier,
              category: cap.category,
            }))
          : getFallbackCapabilities(),
      profileLinks:
        profileLinks.length > 0
          ? profileLinks.map((link) => ({
              label: link.label,
              handle: link.handle,
              description: link.description,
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
      profileLinks: getFallbackProfileLinks(),
    };
  }
}

export async function getLinksPageData(): Promise<{
  siteConfig: SiteConfigPayload;
  profileLinks: PublicProfileLink[];
}> {
  const { payload } = await loadSiteConfigSafe();

  if (!isDatabaseConfigured()) {
    return {
      siteConfig: payload,
      profileLinks: getFallbackProfileLinks(),
    };
  }

  try {
    const profileLinks = await getProfileLinks();
    return {
      siteConfig: payload,
      profileLinks:
        profileLinks.length > 0
          ? profileLinks.map((link) => ({
              label: link.label,
              handle: link.handle,
              description: link.description,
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
      profileLinks: getFallbackProfileLinks(),
    };
  }
}

export async function getNowPageData(): Promise<{
  siteConfig: SiteConfigPayload;
  publishedAt: string;
  entries: PublicNowEntry[];
}> {
  const { payload, publishedAt } = await loadSiteConfigSafe();

  if (!isDatabaseConfigured()) {
    return {
      siteConfig: payload,
      publishedAt,
      entries: getFallbackNowEntries(),
    };
  }

  try {
    const entries = await getNowEntries();
    return {
      siteConfig: payload,
      publishedAt,
      entries:
        entries.length > 0
          ? entries.map((entry) => ({
              bucket: entry.bucket,
              title: entry.title,
              detail: entry.detail,
              updatedAt: entry.updatedAt.toISOString(),
            }))
          : getFallbackNowEntries(),
    };
  } catch {
    return {
      siteConfig: payload,
      publishedAt,
      entries: getFallbackNowEntries(),
    };
  }
}
