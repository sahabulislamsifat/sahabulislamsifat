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
        tagline: p.tagline,
        overview: p.overview,
        role: p.role,
        category: p.category,
        statusLabel: p.statusLabel,
        previewVariant: normalizePreviewVariant(p.previewVariant),
        liveUrl: p.liveUrl,
        repoUrl: p.repoUrl,
        techStack: p.techStack,
        layersTouched: p.layersTouched,
        caseStudyMd: p.caseStudyMd,
        featured: p.featured,
        isPublished: p.isPublished,
        sortOrder: p.sortOrder,
        coverMediaId: p.coverMediaId,
      }))}
      mediaOptions={media}
    />
  );
}
