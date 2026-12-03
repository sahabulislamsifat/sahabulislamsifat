import type { MetadataRoute } from "next";
import {
  getFieldNoteStaticSlugs,
  getProjectStaticSlugs,
} from "@/lib/public-pages-data";
import { buildSitemapEntries, getLiveSeoContext } from "@/lib/seo";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [{ siteUrl }, projectSlugs, noteSlugs] = await Promise.all([
    getLiveSeoContext(),
    getProjectStaticSlugs(),
    getFieldNoteStaticSlugs(),
  ]);

  return buildSitemapEntries(siteUrl, projectSlugs, noteSlugs);
}
