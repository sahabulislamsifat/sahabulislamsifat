import type { Metadata } from "next";
import { LocalizedPageHeader } from "@/components/shared/localized-page-header";
import { PageShell } from "@/components/ui/portfolio-primitives";
import { WorkIndexClient } from "@/components/work/work-index-client";
import { VideoShowcaseSection } from "@/components/shared/video-showcase-section";
import {
  getGitHubSnapshot,
  matchPublicProjectRepoStats,
  type GitHubRepoStats,
} from "@/lib/github";
import { BN_MESSAGES, EN_MESSAGES } from "@/lib/i18n/messages";
import { getWorkIndexData } from "@/lib/public-pages-data";
import { buildPublicPageMetadata, getLiveSeoContext } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const { siteConfig, siteUrl } = await getLiveSeoContext();

  return buildPublicPageMetadata({
    title: "Work",
    description: `Selected production web platforms, AI-first systems, creative studio builds, and 3D interfaces by ${siteConfig.identity.fullName}.`,
    path: "/work",
    siteConfig,
    siteUrl,
  });
}

export default async function WorkPage() {
  const [{ projects, videos }, githubSnapshot] = await Promise.all([
    getWorkIndexData(),
    getGitHubSnapshot(),
  ]);

  const repoStatsBySlug: Record<string, GitHubRepoStats> = {};
  for (const project of projects) {
    const matched = matchPublicProjectRepoStats(project.repoUrl, githubSnapshot);
    if (matched) {
      repoStatsBySlug[project.slug] = matched;
    }
  }

  return (
    <PageShell width="wide" spacing="compact" data-page="work">
      <LocalizedPageHeader
        enEyebrow={EN_MESSAGES.workPage.eyebrow}
        bnEyebrow={BN_MESSAGES.workPage.eyebrow}
        enTitle={EN_MESSAGES.workPage.title}
        bnTitle={BN_MESSAGES.workPage.title}
        enDescription={EN_MESSAGES.workPage.description}
        bnDescription={BN_MESSAGES.workPage.description}
      />

      <WorkIndexClient projects={projects} repoStatsBySlug={repoStatsBySlug} />
      <div className="relative z-20 mt-10 bg-background">
        <div className="bg-surface-solid">
          <VideoShowcaseSection videos={videos} />
        </div>
      </div>
    </PageShell>
  );
}
