import { resolveRenderableAvatarUrl } from "@/lib/avatar";
import { resolveProjectVisualUrl } from "@/lib/project-visuals";
import { isSafeImageUrl } from "@/lib/image-url";
import type {
  ChromeCapabilitySummary,
  ChromeNowSummary,
  ChromeProfileLinkSummary,
} from "@/lib/chrome-data";
import { isDatabaseConfigured } from "@/lib/db";
import {
  applyDynamicHeroMetrics,
  calculatePortfolioCounts,
  getPublicVisitorCount,
} from "@/lib/portfolio-metrics";
import {
  getCapabilities,
  getExperiences,
  getLiveSiteConfig,
  getNowEntries,
  getProfileLinks,
  getPublishedFieldNoteCount,
  getPublishedProjects,
  getSkillTracks,
  getVisibleCertificateCount,
} from "@/lib/portfolio-data";
import type { SiteConfigPayload } from "@/lib/validations";
import {
  VERIFIED_CAPABILITIES,
  VERIFIED_EXPERIENCES,
  VERIFIED_NOW_ENTRIES,
  VERIFIED_PROFILE_LINKS,
  VERIFIED_PROJECTS,
  VERIFIED_SITE_CONFIG,
  VERIFIED_SKILL_TRACKS,
} from "@/lib/verified-baseline";

export interface HomeProject {
  slug: string;
  title: string;
  titleBn?: string | null;
  tagline: string;
  taglineBn?: string | null;
  overview: string;
  overviewBn?: string | null;
  role: string;
  roleBn?: string | null;
  category: "FULL_STACK" | "INTERACTIVE_3D" | "AGENCY";
  productType: string;
  productTypeBn?: string | null;
  statusLabel: string;
  statusLabelBn?: string | null;
  previewVariant: "booking" | "sneaker3d" | "agency" | "marketplace" | "bidding";
  liveUrl: string | null;
  repoUrl: string | null;
  techStack: string[];
  layersTouched: string[];
  featured: boolean;
  showInMobileShowcase: boolean;
  coverImageUrl: string | null;
  galleryUrls: string[];
  coverMedia: {
    url: string;
    width: number | null;
    height: number | null;
    altText: string | null;
  } | null;
  resolvedVisualUrl: string | null;
}

export interface HomeExperience {
  id: string;
  organization: string;
  organizationBn?: string | null;
  role: string;
  roleBn?: string | null;
  location: string | null;
  locationBn?: string | null;
  periodLabel: string;
  periodLabelBn?: string | null;
  summary: string;
  summaryBn?: string | null;
  highlights: string[];
  highlightsBn?: string[];
  techStack: string[];
  layersTouched: string[];
  isCurrent: boolean;
}

export interface PublicSkillTrack {
  id: string;
  slug: string;
  name: string;
  nameBn: string | null;
  description: string;
  descriptionBn: string | null;
  iconKey: string;
  capabilities: Array<{
    name: string;
    nameBn?: string | null;
    tier: "CORE_STACK" | "PROJECT_EXPERIENCE" | "CURRENTLY_EXPLORING";
    category: string;
    categoryBn?: string | null;
  }>;
}

export interface HomeData {
  siteConfig: SiteConfigPayload;
  projects: HomeProject[];
  mobileShowcaseProjects: HomeProject[];
  totalPublishedProjects: number;
  totalVisitors: number;
  experiences: HomeExperience[];
  capabilities: ChromeCapabilitySummary[];
  skillTracks: PublicSkillTrack[];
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

function withSafeAvatar(siteConfig: SiteConfigPayload): SiteConfigPayload {
  return {
    ...siteConfig,
    identity: {
      ...siteConfig.identity,
      avatarUrl: resolveRenderableAvatarUrl(siteConfig.identity.avatarUrl),
    },
  };
}

function getFallbackHomeData(): HomeData {
  const mappedAll: HomeProject[] = VERIFIED_PROJECTS.map((project) => ({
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
    featured: project.featured,
    showInMobileShowcase: project.showInMobileShowcase,
    coverImageUrl: null,
    galleryUrls: [],
    coverMedia: null,
    resolvedVisualUrl: resolveProjectVisualUrl(project.slug, null, null),
  }));
  const featured = mappedAll.filter((p) => p.featured).slice(0, 5);
  const mobileFlagged = mappedAll.filter((p) => p.showInMobileShowcase);
  const mobileShowcaseProjects =
    mobileFlagged.length > 0 ? mobileFlagged : featured.slice(0, 3);
  const metrics = calculatePortfolioCounts({
    projects: VERIFIED_PROJECTS.map((project) => ({
      featured: project.featured,
      isPublished: project.isPublished,
    })),
    activeVentures: VERIFIED_SITE_CONFIG.ventures.filter(
      (venture) => venture.id !== "independent"
    ).length,
    publishedFieldNotes: 0,
    verifiedCredentials: 0,
    totalVisitors: 0,
  });

  return {
    siteConfig: withSafeAvatar(applyDynamicHeroMetrics(VERIFIED_SITE_CONFIG, metrics)),
    totalPublishedProjects: mappedAll.length,
    totalVisitors: metrics.totalVisitors,
    projects: featured,
    mobileShowcaseProjects,
    experiences: VERIFIED_EXPERIENCES.map((exp) => ({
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
    })),
    capabilities: VERIFIED_CAPABILITIES.map((cap) => ({
      name: cap.name,
      nameBn: cap.nameBn ?? null,
      tier: cap.tier,
      category: cap.category,
      categoryBn: cap.categoryBn ?? null,
    })),
    skillTracks: VERIFIED_SKILL_TRACKS.map((track) => ({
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
    })),
    nowEntries: VERIFIED_NOW_ENTRIES.map((entry) => ({
      bucket: entry.bucket,
      title: entry.title,
      titleBn: entry.titleBn ?? null,
      detail: entry.detail,
      detailBn: entry.detailBn ?? null,
    })),
    profileLinks: VERIFIED_PROFILE_LINKS.map((link) => ({
      label: link.label,
      labelBn: link.labelBn ?? null,
      handle: link.handle,
      description: link.description,
      descriptionBn: link.descriptionBn ?? null,
      url: link.url,
      category: link.category,
      iconKey: link.iconKey,
    })),
  };
}

export async function getHomeHeroConfig(): Promise<SiteConfigPayload> {
  if (!isDatabaseConfigured()) {
    return getFallbackHomeData().siteConfig;
  }

  try {
    const [siteConfig, projects, publishedFieldNotes, verifiedCredentials] =
      await Promise.all([
        getLiveSiteConfig(),
        getPublishedProjects(),
        getPublishedFieldNoteCount(),
        getVisibleCertificateCount(),
      ]);
    const portfolioMetrics = calculatePortfolioCounts({
      projects,
      activeVentures: siteConfig.payload.ventures.filter(
        (venture) => venture.id !== "independent"
      ).length,
      publishedFieldNotes,
      verifiedCredentials,
      totalVisitors: 0,
    });

    return withSafeAvatar(
      applyDynamicHeroMetrics(siteConfig.payload, portfolioMetrics)
    );
  } catch {
    return getFallbackHomeData().siteConfig;
  }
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

  const visitorCountPromise = getPublicVisitorCount();

  try {
    const [
      siteConfig,
      projects,
      experiences,
      capabilities,
      skillTracks,
      nowEntries,
      profileLinks,
      publishedFieldNotes,
      verifiedCredentials,
      totalVisitors,
    ] = await Promise.all([
      getLiveSiteConfig(),
      getPublishedProjects(),
      getExperiences(),
      getCapabilities(),
      getSkillTracks(),
      getNowEntries(),
      getProfileLinks(),
      getPublishedFieldNoteCount(),
      getVisibleCertificateCount(),
      visitorCountPromise,
    ]);

    const portfolioMetrics = calculatePortfolioCounts({
      projects,
      activeVentures: siteConfig.payload.ventures.filter(
        (venture) => venture.id !== "independent"
      ).length,
      publishedFieldNotes,
      verifiedCredentials,
      totalVisitors,
    });
    const dynamicSiteConfig = applyDynamicHeroMetrics(siteConfig.payload, portfolioMetrics);

    const mappedProjects: HomeProject[] = projects.map((project) => ({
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
    const featuredProjects = mappedProjects.filter((p) => p.featured).slice(0, 5);
    const mobileFlagged = mappedProjects.filter((p) => p.showInMobileShowcase);
    const mobileShowcaseProjects =
      mobileFlagged.length > 0 ? mobileFlagged : featuredProjects.slice(0, 3);

    return {
      siteConfig: withSafeAvatar(dynamicSiteConfig),
      totalPublishedProjects: mappedProjects.length,
      totalVisitors,
      projects: featuredProjects,
      mobileShowcaseProjects,
      experiences: experiences.map((exp) => ({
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
      })),
      capabilities: capabilities.map((cap) => ({
        name: cap.name,
        nameBn: cap.nameBn,
        tier: cap.tier,
        category: cap.category,
        categoryBn: cap.categoryBn,
      })),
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
          : VERIFIED_SKILL_TRACKS.map((track) => ({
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
            })),
      nowEntries: nowEntries.map((entry) => ({
        bucket: entry.bucket,
        title: entry.title,
        titleBn: entry.titleBn,
        detail: entry.detail,
        detailBn: entry.detailBn,
      })),
      profileLinks: profileLinks.map((link) => ({
        label: link.label,
        labelBn: link.labelBn,
        handle: link.handle,
        description: link.description,
        descriptionBn: link.descriptionBn,
        url: link.url,
        category: link.category,
        iconKey: link.iconKey,
      })),
    };
  } catch {
    return {
      ...getFallbackHomeData(),
      totalVisitors: await visitorCountPromise,
    };
  }
}
