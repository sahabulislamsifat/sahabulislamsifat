import { VideosManager } from "@/components/admin/videos-manager";
import { requireAdminPageSession } from "@/lib/admin-auth-guard";
import { db } from "@/lib/db";
import { isR2Configured } from "@/lib/r2";

export const dynamic = "force-dynamic";

export default async function AdminVideosPage() {
  await requireAdminPageSession();
  const [videos, mediaOptions, projects] = await Promise.all([
    db.videoShowcase.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }] }),
    db.mediaAsset.findMany({ orderBy: { createdAt: "desc" }, select: { id: true, url: true, filename: true } }),
    db.project.findMany({ orderBy: [{ sortOrder: "asc" }, { title: "asc" }], select: { slug: true, title: true, titleBn: true } }),
  ]);

  return (
    <VideosManager
      initialVideos={videos.map((video) => ({
        ...video,
        sourceType: video.sourceType === "EXTERNAL" ? "EXTERNAL" as const : "R2" as const,
        mimeType: video.mimeType === "video/mp4" || video.mimeType === "video/webm" ? video.mimeType : null,
        createdAt: video.createdAt.toISOString(),
      }))}
      mediaOptions={mediaOptions}
      projects={projects}
      r2Configured={isR2Configured()}
    />
  );
}
