import { ExperienceManager } from "@/components/admin/experience-manager";
import { requireAdminPageSession } from "@/lib/admin-auth-guard";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminExperiencePage() {
  await requireAdminPageSession();
  const experiences = await db.experience.findMany({
    orderBy: [{ sortOrder: "asc" }, { organization: "asc" }],
  });

  return (
    <ExperienceManager
      initialExperiences={experiences.map((exp) => ({
        id: exp.id,
        organization: exp.organization,
        role: exp.role,
        location: exp.location,
        periodLabel: exp.periodLabel,
        summary: exp.summary,
        highlights: exp.highlights,
        techStack: exp.techStack,
        layersTouched: exp.layersTouched,
        isCurrent: exp.isCurrent,
        showOnResume: exp.showOnResume,
        sortOrder: exp.sortOrder,
      }))}
    />
  );
}
