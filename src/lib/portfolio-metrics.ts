import { isDatabaseConfigured } from "@/lib/db";
import { db } from "@/lib/db";
import type { SiteConfigPayload } from "@/lib/validations";

export interface PortfolioCounts {
  featuredSystems: number;
  totalBuilds: number;
  activeVentures: number;
  publishedFieldNotes: number;
  verifiedCredentials: number;
  totalVisitors: number;
}

export function bengaliDigits(value: number): string {
  return String(value).replace(/\d/g, (digit) => "০১২৩৪৫৬৭৮৯"[Number(digit)] ?? digit);
}

export function calculatePortfolioCounts(input: {
  projects: readonly { featured: boolean; isPublished: boolean }[];
  activeVentures: number;
  publishedFieldNotes: number;
  verifiedCredentials: number;
  totalVisitors: number;
}): PortfolioCounts {
  const published = input.projects.filter((project) => project.isPublished);
  return {
    featuredSystems: published.filter((project) => project.featured).length,
    totalBuilds: published.length,
    activeVentures: input.activeVentures,
    publishedFieldNotes: input.publishedFieldNotes,
    verifiedCredentials: input.verifiedCredentials,
    totalVisitors: input.totalVisitors,
  };
}

export function applyDynamicHeroMetrics(
  payload: SiteConfigPayload,
  counts: PortfolioCounts
): SiteConfigPayload {
  const metrics = payload.hero.metrics.slice(0, 3).map((metric, index) => {
    if (index === 2) {
      return {
        ...metric,
        value: String(counts.featuredSystems) + " Core Systems",
        valueBn: bengaliDigits(counts.featuredSystems) + "টি মূল সিস্টেম",
        detail: String(counts.totalBuilds) + " Total Builds",
        detailBn: "মোট " + bengaliDigits(counts.totalBuilds) + "টি বিল্ড",
      };
    }
    return metric;
  });
  return { ...payload, hero: { ...payload.hero, metrics } };
}

export async function getPublicVisitorCount(): Promise<number> {
  if (!isDatabaseConfigured()) return 0;
  try {
    return await db.pageView.count();
  } catch {
    return 0;
  }
}
