import type { Metadata } from "next";
import { ResumeClient } from "@/components/resume/resume-client";
import { PageShell } from "@/components/ui/portfolio-primitives";
import { resolveSurfaceImageUrl } from "@/lib/avatar";
import { getResumePageData } from "@/lib/public-pages-data";
import { buildPublicPageMetadata, getLiveSeoContext } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const { siteConfig, siteUrl } = await getLiveSeoContext();

  return buildPublicPageMetadata({
    title: "Resume",
    description: `Curriculum vitae, production roles, Dhaka Central University education, production systems, and engineering capabilities of ${siteConfig.identity.fullName}.`,
    path: "/resume",
    siteConfig,
    siteUrl,
  });
}

export default async function ResumePage() {
  const {
    siteConfig,
    experiences,
    projects,
    capabilities,
    skillTracks,
    certificates,
    profileLinks,
  } = await getResumePageData();

  const avatarUrl = resolveSurfaceImageUrl(siteConfig, "resumePortraitUrl");
  const githubLink =
    profileLinks.find((link) => link.iconKey === "github")?.url ??
    "https://github.com/sahabulislamsifat";
  const linkedinLink =
    profileLinks.find((link) => link.iconKey === "linkedin")?.url ??
    "https://linkedin.com/in/sahabulislamsifat";
  const siteHost = siteConfig.seo.siteUrl.replace(/^https?:\/\//i, "");

  return (
    <PageShell width="narrow" spacing="compact" data-page="resume">
      <ResumeClient
        siteConfig={siteConfig}
        avatarUrl={avatarUrl}
        githubLink={githubLink}
        linkedinLink={linkedinLink}
        siteHost={siteHost}
        experiences={experiences}
        projects={projects}
        capabilities={capabilities}
        skillTracks={skillTracks}
        certificates={certificates}
      />
    </PageShell>
  );
}
