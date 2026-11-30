import type {
  ChromeCapabilitySummary,
  ChromeNowSummary,
  ChromeProfileLinkSummary,
} from "@/lib/chrome-data";
import { isDatabaseConfigured } from "@/lib/db";
import {
  getCapabilities,
  getExperiences,
  getLiveSiteConfig,
  getNowEntries,
  getProfileLinks,
  getPublishedProjects,
} from "@/lib/portfolio-data";
import type { SiteConfigPayload } from "@/lib/validations";
import {
  VERIFIED_CAPABILITIES,
  VERIFIED_EXPERIENCES,
  VERIFIED_NOW_ENTRIES,
  VERIFIED_PROFILE_LINKS,
  VERIFIED_PROJECTS,
  VERIFIED_SITE_CONFIG,
} from "@/lib/verified-baseline";

export interface HomeProject {
  slug: string;
  title: string;
  tagline: string;
  overview: string;
  role: string;
  category: "FULL_STACK" | "INTERACTIVE_3D" | "AGENCY";
  statusLabel: string;
  previewVariant: "booking" | "sneaker3d" | "agency" | "marketplace" | "bidding";
  liveUrl: string | null;
  repoUrl: string | null;
  techStack: string[];
  layersTouched: string[];
  featured: boolean;
}

export interface HomeExperience {
  id: string;
  organization: string;
  role: string;
  location: string | null;
  periodLabel: string;
  summary: string;
  highlights: string[];
  techStack: string[];
  layersTouched: string[];
  isCurrent: boolean;
}

export interface HomeData {
  siteConfig: SiteConfigPayload;
  projects: HomeProject[];
  experiences: HomeExperience[];
  capabilities: ChromeCapabilitySummary[];
  nowEntries: ChromeNowSummary[];
  profileLinks: ChromeProfileLinkSummary[];
}

function normalizePreviewVariant(
  variant: string
): HomeProject["previewVariant"] {
  if (
    variant === "booking" ||
    variant === "sneaker3d" ||
    variant === "agency" ||
    variant === "marketplace" ||
    variant === "bidding"
  ) {
    return variant;
  }
  return "booking";
}

function getFallbackHomeData(): HomeData {
  return {
    siteConfig: VERIFIED_SITE_CONFIG,
    projects: VERIFIED_PROJECTS.map((project) => ({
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
      featured: project.featured,
    })),
    experiences: VERIFIED_EXPERIENCES.map((exp) => ({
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
    })),
    capabilities: VERIFIED_CAPABILITIES.map((cap) => ({
      name: cap.name,
      tier: cap.tier,
      category: cap.category,
    })),
    nowEntries: VERIFIED_NOW_ENTRIES.map((entry) => ({
      bucket: entry.bucket,
      title: entry.title,
      detail: entry.detail,
    })),
    profileLinks: VERIFIED_PROFILE_LINKS.map((link) => ({
      label: link.label,
      handle: link.handle,
      description: link.description,
      url: link.url,
      category: link.category,
      iconKey: link.iconKey,
    })),
  };
}

/**
 * Load Home page data from cached live DB queries (`tags: ["portfolio"]`)
 * when DATABASE_URL is configured, falling back cleanly to verified Phase 4
 * constants when offline or unmigrated.
 */
export async function getHomeData(): Promise<HomeData> {
  if (!isDatabaseConfigured()) {
    return getFallbackHomeData();
  }

  try {
    const [
      siteConfig,
      projects,
      experiences,
      capabilities,
      nowEntries,
      profileLinks,
    ] = await Promise.all([
      getLiveSiteConfig(),
      getPublishedProjects(),
      getExperiences(),
      getCapabilities(),
      getNowEntries(),
      getProfileLinks(),
    ]);

    return {
      siteConfig: siteConfig.payload,
      projects: projects.map((project) => ({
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
        featured: project.featured,
      })),
      experiences: experiences.map((exp) => ({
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
      })),
      capabilities: capabilities.map((cap) => ({
        name: cap.name,
        tier: cap.tier,
        category: cap.category,
      })),
      nowEntries: nowEntries.map((entry) => ({
        bucket: entry.bucket,
        title: entry.title,
        detail: entry.detail,
      })),
      profileLinks: profileLinks.map((link) => ({
        label: link.label,
        handle: link.handle,
        description: link.description,
        url: link.url,
        category: link.category,
        iconKey: link.iconKey,
      })),
    };
  } catch {
    return getFallbackHomeData();
  }
}
