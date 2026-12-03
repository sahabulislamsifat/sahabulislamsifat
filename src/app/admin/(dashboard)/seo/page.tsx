import { SeoEditor } from "@/components/admin/site-config-editors";
import { requireAdminPageSession } from "@/lib/admin-auth-guard";
import { getOrInitializeSiteConfigRow } from "@/lib/admin-mutations";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminSeoPage() {
  await requireAdminPageSession();
  const [config, media] = await Promise.all([
    getOrInitializeSiteConfigRow(),
    db.mediaAsset.findMany({
      orderBy: { createdAt: "desc" },
      select: { id: true, url: true, filename: true },
    }),
  ]);

  return (
    <SeoEditor
      initialSeo={config.draftPayload.seo}
      initialIdentity={config.draftPayload.identity}
      mediaOptions={media}
    />
  );
}
