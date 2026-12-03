import { ProjectsManager } from "@/components/admin/projects-manager";
import { requireAdminPageSession } from "@/lib/admin-auth-guard";
import { db } from "@/lib/db";
import { normalizePreviewVariant } from "@/lib/project-meta";

export const dynamic = "force-dynamic";

export default async function AdminProjectsPage() {
  await requireAdminPageSession();
  const [projects, media] = await Promise.all([
    db.project.findMany({
      orderBy: [{ sortOrder: "asc" }, { title: "asc" }],
    }),
    db.mediaAsset.findMany({
      orderBy: { createdAt: "desc" },
      select: { id: true, url: true, filename: true },
    }),
  ]);

  return (
    <ProjectsManager
      initialProjects={projects.map((p) => ({
        id: p.id,
        slug: p.slug,
        title: p.title,
        titleBn: p.titleBn,
        tagline: p.tagline,
        taglineBn: p.taglineBn,
        overview: p.overview,
        overviewBn: p.overviewBn,
        role: p.role,
        roleBn: p.roleBn,
        category: p.category,
        productType: p.productType,
        productTypeBn: p.productTypeBn,
        statusLabel: p.statusLabel,
        statusLabelBn: p.statusLabelBn,
        previewVariant: normalizePreviewVariant(p.previewVariant),
        liveUrl: p.liveUrl,
        repoUrl: p.repoUrl,
        techStack: p.techStack,
        layersTouched: p.layersTouched,
        caseStudyMd: p.caseStudyMd,
        caseStudyMdBn: p.caseStudyMdBn,
        featured: p.featured,
        showInMobileShowcase: p.showInMobileShowcase,
        isPublished: p.isPublished,
        sortOrder: p.sortOrder,
        coverImageUrl: p.coverImageUrl,
        galleryUrls: p.galleryUrls,
        coverMediaId: p.coverMediaId,
      }))}
      mediaOptions={media}
    />
  );
}
