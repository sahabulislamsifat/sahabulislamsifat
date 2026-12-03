import { resolveRenderableAvatarUrl, resolveSurfaceImageUrl } from "@/lib/avatar";
import { isDatabaseConfigured } from "@/lib/db";
import {
  getCapabilities,
  getLiveSiteConfig,
  getNowEntries,
  getProfileLinks,
  getPublishedFieldNotes,
  getPublishedProjects,
} from "@/lib/portfolio-data";
import type { SiteConfigPayload } from "@/lib/validations";
import {
  VERIFIED_CAPABILITIES,
  VERIFIED_NOW_ENTRIES,
  VERIFIED_PROFILE_LINKS,
  VERIFIED_PROJECTS,
  VERIFIED_SITE_CONFIG,
} from "@/lib/verified-baseline";

export interface ChromeProjectSummary {
  slug: string;
  title: string;
  titleBn?: string | null;
  tagline: string;
  taglineBn?: string | null;
  category: "FULL_STACK" | "INTERACTIVE_3D" | "AGENCY";
  statusLabel: string;
  statusLabelBn?: string | null;
}

export interface ChromeCapabilitySummary {
  name: string;
  nameBn?: string | null;
  tier: "CORE_STACK" | "PROJECT_EXPERIENCE" | "CURRENTLY_EXPLORING";
  category: string;
  categoryBn?: string | null;
}

export interface ChromeNowSummary {
  bucket: string;
  title: string;
  titleBn?: string | null;
  detail: string;
  detailBn?: string | null;
}

export interface ChromeFieldNoteSummary {
  slug: string;
  title: string;
  titleBn?: string | null;
  summary: string;
  summaryBn?: string | null;
  tags: string[];
}

export interface ChromeProfileLinkSummary {
  label: string;
  labelBn?: string | null;
  handle: string;
  description: string;
  descriptionBn?: string | null;
  url: string;
  category: string;
  iconKey: string;
}

export interface ChromeData {
  identity: SiteConfigPayload["identity"];
  contact: SiteConfigPayload["contact"];
  stackLayers: SiteConfigPayload["stackLayers"];
  bilingualOverrides?: SiteConfigPayload["bilingualOverrides"];
  projects: ChromeProjectSummary[];
  fieldNotes: ChromeFieldNoteSummary[];
  capabilities: ChromeCapabilitySummary[];
  nowEntries: ChromeNowSummary[];
  profileLinks: ChromeProfileLinkSummary[];
}

function getFallbackChromeData(): ChromeData {
  return {
    identity: {
      ...VERIFIED_SITE_CONFIG.identity,
      avatarUrl: resolveRenderableAvatarUrl(
        VERIFIED_SITE_CONFIG.identity.mediaSlots.navbarAvatarUrl ??
          VERIFIED_SITE_CONFIG.identity.avatarUrl
      ),
    },
    contact: VERIFIED_SITE_CONFIG.contact,
    stackLayers: VERIFIED_SITE_CONFIG.stackLayers,
    bilingualOverrides: VERIFIED_SITE_CONFIG.bilingualOverrides,
    projects: VERIFIED_PROJECTS.map((project) => ({
      slug: project.slug,
      title: project.title,
      titleBn: project.titleBn ?? null,
      tagline: project.tagline,
      taglineBn: project.taglineBn ?? null,
      category: project.category,
      statusLabel: project.statusLabel,
      statusLabelBn: project.statusLabelBn ?? null,
    })),
    fieldNotes: [],
    capabilities: VERIFIED_CAPABILITIES.map((cap) => ({
      name: cap.name,
      nameBn: cap.nameBn ?? null,
      tier: cap.tier,
      category: cap.category,
      categoryBn: cap.categoryBn ?? null,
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

/**
 * Load verified public chrome data from the cached live DB layer when
 * DATABASE_URL is active, falling back cleanly to the Phase 4 baseline.
 */
export async function getChromeData(): Promise<ChromeData> {
  if (!isDatabaseConfigured()) {
    return getFallbackChromeData();
  }

  try {
    const [siteConfig, projects, capabilities, nowEntries, profileLinks, fieldNotes] =
      await Promise.all([
        getLiveSiteConfig(),
        getPublishedProjects(),
        getCapabilities(),
        getNowEntries(),
        getProfileLinks(),
        getPublishedFieldNotes(),
      ]);

    return {
      identity: {
        ...siteConfig.payload.identity,
        avatarUrl: resolveRenderableAvatarUrl(
          resolveSurfaceImageUrl(siteConfig.payload, "navbarAvatarUrl")
        ),
      },
      contact: siteConfig.payload.contact,
      stackLayers: siteConfig.payload.stackLayers,
      bilingualOverrides: siteConfig.payload.bilingualOverrides,
      projects: projects.map((project) => ({
        slug: project.slug,
        title: project.title,
        titleBn: project.titleBn,
        tagline: project.tagline,
        taglineBn: project.taglineBn,
        category: project.category,
        statusLabel: project.statusLabel,
        statusLabelBn: project.statusLabelBn,
      })),
      fieldNotes: fieldNotes.map((note) => ({
        slug: note.slug,
        title: note.title,
        titleBn: note.titleBn,
        summary: note.summary,
        summaryBn: note.summaryBn,
        tags: note.tags,
      })),
      capabilities: capabilities.map((cap) => ({
        name: cap.name,
        nameBn: cap.nameBn,
        tier: cap.tier,
        category: cap.category,
        categoryBn: cap.categoryBn,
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
    return getFallbackChromeData();
  }
}
