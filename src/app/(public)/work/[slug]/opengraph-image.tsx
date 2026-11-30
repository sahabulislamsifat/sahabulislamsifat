import { OG_IMAGE_SIZE, renderPortfolioOgImage } from "@/lib/og-card";
import { PROJECT_CATEGORY_LABEL } from "@/lib/project-meta";
import {
  getProjectDetailBySlug,
  getProjectStaticSlugs,
} from "@/lib/public-pages-data";
import { getLiveSeoContext } from "@/lib/seo";

export const alt = "Project Engineering Case Study — Sahabul Islam Sifat";
export const size = OG_IMAGE_SIZE;
export const contentType = "image/png";

export async function generateStaticParams() {
  const slugs = await getProjectStaticSlugs();
  return slugs.map((slug) => ({ slug }));
}

export default async function ProjectOpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [detail, seo] = await Promise.all([
    getProjectDetailBySlug(slug),
    getLiveSeoContext(),
  ]);

  const host = seo.siteUrl.replace(/^https?:\/\//i, "");

  if (!detail) {
    return renderPortfolioOgImage({
      eyebrow: "SELECTED WORK · CASE STUDY",
      title: seo.siteConfig.identity.fullName,
      subtitle: seo.siteConfig.seo.description,
      badges: ["Full-Stack", "TypeScript", "Next.js", "PostgreSQL"],
      monogram: seo.siteConfig.identity.monogram,
      footerRight: `${host}/work`,
    });
  }

  const { project } = detail;

  return renderPortfolioOgImage({
    eyebrow: `CASE STUDY · ${PROJECT_CATEGORY_LABEL[project.category]} · ${project.statusLabel}`,
    title: project.title,
    subtitle: project.tagline,
    badges: project.techStack,
    monogram: seo.siteConfig.identity.monogram,
    footerLeft: `${seo.siteConfig.identity.fullName} · ${project.role}`,
    footerRight: `${host}/work/${project.slug}`,
  });
}
