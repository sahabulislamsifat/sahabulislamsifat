import { MediaGrid } from "@/components/admin/media-grid";
import { requireAdminPageSession } from "@/lib/admin-auth-guard";
import { db } from "@/lib/db";
import { isR2Configured } from "@/lib/r2";

export const dynamic = "force-dynamic";

export default async function AdminMediaPage() {
  await requireAdminPageSession();
  const assets = await db.mediaAsset.findMany({
    orderBy: { createdAt: "desc" },
  });

  return (
    <MediaGrid
      r2Configured={isR2Configured()}
      initialAssets={assets.map((asset) => ({
        id: asset.id,
        key: asset.key,
        url: asset.url,
        filename: asset.filename,
        mimeType: asset.mimeType,
        sizeBytes: asset.sizeBytes,
        width: asset.width,
        height: asset.height,
        altText: asset.altText,
        createdAt: asset.createdAt.toISOString(),
      }))}
    />
  );
}
