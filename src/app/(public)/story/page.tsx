import type { Metadata } from "next";
import { StoryClient } from "@/components/story/story-client";
import { VideoShowcaseSection } from "@/components/shared/video-showcase-section";
import { resolveSurfaceImageUrl } from "@/lib/avatar";
import { getStoryPageData } from "@/lib/public-pages-data";
import { buildPublicPageMetadata, getLiveSeoContext } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const { siteConfig, siteUrl } = await getLiveSeoContext();

  return buildPublicPageMetadata({
    title: "Story",
    description: `Engineering narrative, product thinking, and capability matrix of ${siteConfig.identity.fullName}.`,
    path: "/story",
    siteConfig,
    siteUrl,
  });
}

export default async function StoryPage() {
  const { siteConfig, chapters, capabilities, skillTracks, certificates, videos } =
    await getStoryPageData();
  const storySiteConfig = {
    ...siteConfig,
    identity: {
      ...siteConfig.identity,
      avatarUrl: resolveSurfaceImageUrl(siteConfig, "storyPortraitUrl"),
    },
  };

  return (
    <>
      <StoryClient
        siteConfig={storySiteConfig}
        chapters={chapters}
        capabilities={capabilities}
        skillTracks={skillTracks}
        certificates={certificates}
      />
      <VideoShowcaseSection
        videos={videos}
        className="mx-auto mt-12 w-full max-w-7xl px-4 pb-16 sm:px-6 lg:px-8"
      />
    </>
  );
}
