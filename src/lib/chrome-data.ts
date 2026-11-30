import { isDatabaseConfigured } from "@/lib/db";
import {
  getCapabilities,
  getLiveSiteConfig,
  getNowEntries,
  getProfileLinks,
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
  tagline: string;
  category: "FULL_STACK" | "INTERACTIVE_3D" | "AGENCY";
  statusLabel: string;
}

export interface ChromeCapabilitySummary {
  name: string;
  tier: "CORE_STACK" | "PROJECT_EXPERIENCE" | "CURRENTLY_EXPLORING";
  category: string;
}

export interface ChromeNowSummary {
  bucket: string;
  title: string;
  detail: string;
}

export interface ChromeProfileLinkSummary {
  label: string;
  handle: string;
  description: string;
  url: string;
  category: string;
  iconKey: string;
}

export interface ChromeData {
  identity: SiteConfigPayload["identity"];
  contact: SiteConfigPayload["contact"];
  stackLayers: SiteConfigPayload["stackLayers"];
  projects: ChromeProjectSummary[];
  capabilities: ChromeCapabilitySummary[];
  nowEntries: ChromeNowSummary[];
  profileLinks: ChromeProfileLinkSummary[];
}

function getFallbackChromeData(): ChromeData {
  return {
    identity: VERIFIED_SITE_CONFIG.identity,
    contact: VERIFIED_SITE_CONFIG.contact,
    stackLayers: VERIFIED_SITE_CONFIG.stackLayers,
    projects: VERIFIED_PROJECTS.map((project) => ({
      slug: project.slug,
      title: project.title,
      tagline: project.tagline,
      category: project.category,
      statusLabel: project.statusLabel,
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
 * Load verified public chrome data from the cached live DB layer when
 * DATABASE_URL is active, falling back cleanly to the Phase 4 baseline.
 */
export async function getChromeData(): Promise<ChromeData> {
  if (!isDatabaseConfigured()) {
    return getFallbackChromeData();
  }

  try {
    const [siteConfig, projects, capabilities, nowEntries, profileLinks] =
      await Promise.all([
        getLiveSiteConfig(),
        getPublishedProjects(),
        getCapabilities(),
        getNowEntries(),
        getProfileLinks(),
      ]);

    return {
      identity: siteConfig.payload.identity,
      contact: siteConfig.payload.contact,
      stackLayers: siteConfig.payload.stackLayers,
      projects: projects.map((project) => ({
        slug: project.slug,
        title: project.title,
        tagline: project.tagline,
        category: project.category,
        statusLabel: project.statusLabel,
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
    return getFallbackChromeData();
  }
}
