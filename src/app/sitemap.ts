import type { MetadataRoute } from "next";
import { getProjectStaticSlugs } from "@/lib/public-pages-data";
import { buildSitemapEntries, getLiveSeoContext } from "@/lib/seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [{ siteUrl }, projectSlugs] = await Promise.all([
    getLiveSeoContext(),
    getProjectStaticSlugs(),
  ]);

  return buildSitemapEntries(siteUrl, projectSlugs);
}
