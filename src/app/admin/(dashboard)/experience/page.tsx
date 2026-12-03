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
        organizationBn: exp.organizationBn,
        role: exp.role,
        roleBn: exp.roleBn,
        location: exp.location,
        locationBn: exp.locationBn,
        periodLabel: exp.periodLabel,
        periodLabelBn: exp.periodLabelBn,
        summary: exp.summary,
        summaryBn: exp.summaryBn,
        highlights: exp.highlights,
        highlightsBn: exp.highlightsBn,
        techStack: exp.techStack,
        layersTouched: exp.layersTouched,
        isCurrent: exp.isCurrent,
        showOnResume: exp.showOnResume,
        sortOrder: exp.sortOrder,
      }))}
    />
  );
}
