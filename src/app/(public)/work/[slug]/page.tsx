import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { WorkDetailClient } from "@/components/work/work-detail-client";
import { VideoShowcaseSection } from "@/components/shared/video-showcase-section";
import {
  getGitHubSnapshot,
  matchPublicProjectRepoStats,
} from "@/lib/github";
import {
  getProjectDetailBySlug,
  getProjectStaticSlugs,
  getWorkIndexData,
} from "@/lib/public-pages-data";
import {
  buildProjectJsonLd,
  buildPublicPageMetadata,
  getLiveSeoContext,
} from "@/lib/seo";

export const dynamicParams = true;

export async function generateStaticParams() {
  const slugs = await getProjectStaticSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const [detail, { siteConfig, siteUrl }] = await Promise.all([
    getProjectDetailBySlug(slug),
    getLiveSeoContext(),
  ]);

  if (!detail) {
    return {
      title: "Project Not Found",
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  return buildPublicPageMetadata({
    title: `${detail.project.title} — Work`,
    description: detail.project.tagline,
    path: `/work/${detail.project.slug}`,
    siteConfig,
    siteUrl,
    imageUrl: detail.project.coverMedia?.url ?? detail.project.coverImageUrl,
  });
}

export default async function ProjectCaseStudyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [detail, workIndex, githubSnapshot] = await Promise.all([
    getProjectDetailBySlug(slug),
    getWorkIndexData(),
    getGitHubSnapshot(),
  ]);

  if (!detail) {
    notFound();
  }

  const totalCount = workIndex.projects.length || 1;
  const foundIndex = workIndex.projects.findIndex(
    (p) => p.slug === detail.project.slug
  );
  const projectIndex = foundIndex >= 0 ? foundIndex + 1 : 1;
  const repoStats = matchPublicProjectRepoStats(
    detail.project.repoUrl,
    githubSnapshot
  );
  const { siteUrl } = await getLiveSeoContext();
  const jsonLd = JSON.stringify(
    buildProjectJsonLd(
      {
        ...detail.project,
        coverImageUrl:
          detail.project.coverMedia?.url ?? detail.project.coverImageUrl,
      },
      siteUrl
    )
  ).replace(/</g, "\\u003c");

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd }}
      />
      <WorkDetailClient
        project={detail.project}
        previousProject={detail.previousProject}
        nextProject={detail.nextProject}
        projectIndex={projectIndex}
        totalCount={totalCount}
        repoStats={repoStats}
      />
      <VideoShowcaseSection
        videos={detail.videos}
        className="mx-auto mt-12 w-full max-w-7xl px-4 pb-16 sm:px-6 lg:px-8"
      />
    </>
  );
}
