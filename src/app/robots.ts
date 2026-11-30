import type { MetadataRoute } from "next";
import { buildRobotsConfig, getLiveSeoContext } from "@/lib/seo";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const { siteUrl } = await getLiveSeoContext();
  return buildRobotsConfig(siteUrl);
}
