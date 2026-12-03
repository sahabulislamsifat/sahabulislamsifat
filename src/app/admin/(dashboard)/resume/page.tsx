import { ResumeEditor } from "@/components/admin/site-config-editors";
import { requireAdminPageSession } from "@/lib/admin-auth-guard";
import { getOrInitializeSiteConfigRow } from "@/lib/admin-mutations";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminResumePage() {
  await requireAdminPageSession();
  const [config, experiences] = await Promise.all([
    getOrInitializeSiteConfigRow(),
    db.experience.findMany({
      orderBy: [{ sortOrder: "asc" }, { organization: "asc" }],
      select: {
        id: true,
        organization: true,
        role: true,
        periodLabel: true,
        showOnResume: true,
      },
    }),
  ]);

  return (
    <ResumeEditor
      initialResumeMeta={config.draftPayload.resumeMeta}
      initialBiography={config.draftPayload.biography}
      initialExperiences={experiences}
    />
  );
}
