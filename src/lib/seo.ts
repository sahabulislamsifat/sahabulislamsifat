import { cache } from "react";
import type { Metadata, MetadataRoute } from "next";
import { isDatabaseConfigured } from "@/lib/db";
import { getLiveSiteConfig, getProfileLinks } from "@/lib/portfolio-data";
import type { SiteConfigPayload } from "@/lib/validations";
import {
  VERIFIED_PROFILE_LINKS,
  VERIFIED_SITE_CONFIG,
} from "@/lib/verified-baseline";

export const DEFAULT_CANONICAL_SITE_URL = "https://sahabulislamsifat.vercel.app";

const KNOWN_VERIFIED_SAMES_FALLBACK = [
  "https://github.com/sahabulislamsifat",
  "https://linkedin.com/in/sahabulislamsifat",
  "https://facebook.com/sahabulislamsifat",
  "https://desitudio.netlify.app",
] as const;

const SAME_AS_ALLOWED_HOSTS = new Set([
  "github.com",
  "www.github.com",
  "linkedin.com",
  "www.linkedin.com",
  "facebook.com",
  "www.facebook.com",
  "desitudio.netlify.app",
]);

function normalizeValidHttpOrigin(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const trimmed = raw.trim().replace(/\/+$/, "");
  if (!trimmed) return null;

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return null;
    }
    if (parsed.hostname.toLowerCase().endsWith(".web.app")) {
      return null;
    }
    return parsed.origin;
  } catch {
    return null;
  }
}

/**
 * Resolve canonical public origin, migrating any pre-launch `.web.app` strings
 * cleanly to `https://sahabulislamsifat.vercel.app` while honoring custom domains
 * or NEXT_PUBLIC_SITE_URL overrides.
 */
export function getCanonicalSiteUrl(siteConfigUrl?: string | null): string {
  const fromEnv = normalizeValidHttpOrigin(process.env.NEXT_PUBLIC_SITE_URL);
  if (fromEnv) {
    return fromEnv;
  }
  const fromConfig = normalizeValidHttpOrigin(siteConfigUrl);
  if (fromConfig) {
    return fromConfig;
  }
  return DEFAULT_CANONICAL_SITE_URL;
}

export const getLiveSeoContext = cache(async (): Promise<{
  siteConfig: SiteConfigPayload;
  siteUrl: string;
  profileUrls: string[];
}> => {
  if (!isDatabaseConfigured()) {
    return {
      siteConfig: VERIFIED_SITE_CONFIG,
      siteUrl: getCanonicalSiteUrl(VERIFIED_SITE_CONFIG.seo.siteUrl),
      profileUrls: [...KNOWN_VERIFIED_SAMES_FALLBACK],
    };
  }

  try {
    const [config, links] = await Promise.all([
      getLiveSiteConfig(),
      getProfileLinks(),
    ]);

    const sameAsUrls = links
      .map((l) => l.url)
      .filter((url) => {
        try {
          const parsed = new URL(url);
          return SAME_AS_ALLOWED_HOSTS.has(parsed.hostname.toLowerCase());
        } catch {
          return false;
        }
      });

    return {
      siteConfig: config.payload,
      siteUrl: getCanonicalSiteUrl(config.payload.seo.siteUrl),
      profileUrls:
        sameAsUrls.length > 0 ? sameAsUrls : [...KNOWN_VERIFIED_SAMES_FALLBACK],
    };
  } catch {
    return {
      siteConfig: VERIFIED_SITE_CONFIG,
      siteUrl: getCanonicalSiteUrl(VERIFIED_SITE_CONFIG.seo.siteUrl),
      profileUrls: VERIFIED_PROFILE_LINKS.map((l) => l.url).filter((url) => {
        try {
          return SAME_AS_ALLOWED_HOSTS.has(new URL(url).hostname.toLowerCase());
        } catch {
          return false;
        }
      }),
    };
  }
});

export function buildPublicPageMetadata(options: {
  title?: string;
  absoluteTitle?: string;
  description: string;
  path: string;
  siteConfig: SiteConfigPayload;
  siteUrl: string;
  imageUrl?: string | null;
  useRouteOgImage?: boolean;
}): Metadata {
  const normalizedPath =
    options.path === "/" ? "" : `/${options.path.replace(/^\/+|\/+$/g, "")}`;
  const canonicalUrl = `${options.siteUrl}${normalizedPath}`;
  const displayTitle =
    options.absoluteTitle ??
    (options.title
      ? `${options.title} — ${options.siteConfig.identity.fullName}`
      : options.siteConfig.seo.title);

  const explicitImage = options.imageUrl ?? options.siteConfig.seo.ogImageUrl;
  const resolvedOgImage =
    explicitImage ??
    (options.useRouteOgImage ? null : `${options.siteUrl}/opengraph-image`);
  const resolvedTwitterImage =
    explicitImage ??
    (options.useRouteOgImage ? null : `${options.siteUrl}/twitter-image`);

  return {
    ...(options.absoluteTitle
      ? { title: { absolute: options.absoluteTitle } }
      : options.title
        ? { title: options.title }
        : {}),
    description: options.description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      type: "website",
      url: canonicalUrl,
      siteName: options.siteConfig.identity.fullName,
      title: displayTitle,
      description: options.description,
      ...(resolvedOgImage
        ? {
            images: [
              {
                url: resolvedOgImage,
                width: 1200,
                height: 630,
                alt: displayTitle,
              },
            ],
          }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: displayTitle,
      description: options.description,
      ...(resolvedTwitterImage ? { images: [resolvedTwitterImage] } : {}),
    },
  };
}

export function buildPersonWebsiteJsonLd(
  siteConfig: SiteConfigPayload,
  siteUrl: string,
  profileUrls: readonly string[]
) {
  const uniqueSameAs = Array.from(new Set(profileUrls)).filter((url) =>
    /^https?:\/\//i.test(url)
  );
  const handle = siteConfig.identity.handle.replace(/^@/, "");

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": `${siteUrl}/#person`,
        name: siteConfig.identity.fullName,
        alternateName: handle,
        jobTitle: siteConfig.identity.title,
        url: siteUrl,
        email: `mailto:${siteConfig.contact.email}`,
        address: {
          "@type": "PostalAddress",
          addressLocality: "Dhaka",
          addressCountry: "BD",
        },
        sameAs: uniqueSameAs,
      },
      {
        "@type": "WebSite",
        "@id": `${siteUrl}/#website`,
        name: siteConfig.identity.fullName,
        url: siteUrl,
        description: siteConfig.seo.description,
        publisher: {
          "@id": `${siteUrl}/#person`,
        },
      },
    ],
  };
}

export function buildSitemapEntries(
  siteUrl: string,
  projectSlugs: readonly string[]
): MetadataRoute.Sitemap {
  const now = new Date();
  const staticRoutes: Array<{
    path: string;
    changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
    priority: number;
  }> = [
    { path: "", changeFrequency: "weekly", priority: 1.0 },
    { path: "/work", changeFrequency: "weekly", priority: 0.9 },
    { path: "/story", changeFrequency: "monthly", priority: 0.8 },
    { path: "/resume", changeFrequency: "monthly", priority: 0.8 },
    { path: "/links", changeFrequency: "monthly", priority: 0.7 },
    { path: "/now", changeFrequency: "weekly", priority: 0.7 },
  ];

  const entries: MetadataRoute.Sitemap = staticRoutes.map((route) => ({
    url: `${siteUrl}${route.path}`,
    lastModified: now,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));

  for (const slug of projectSlugs) {
    entries.push({
      url: `${siteUrl}/work/${slug}`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.85,
    });
  }

  return entries;
}

export function buildRobotsConfig(siteUrl: string): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/admin/", "/api/"],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
