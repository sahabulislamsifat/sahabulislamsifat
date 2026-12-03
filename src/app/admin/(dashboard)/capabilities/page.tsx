import { CapabilitiesManager } from "@/components/admin/capabilities-manager";
import { requireAdminPageSession } from "@/lib/admin-auth-guard";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminCapabilitiesPage() {
  await requireAdminPageSession();
  const [skillTracks, capabilities] = await Promise.all([
    db.skillTrack.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      include: {
        _count: { select: { capabilities: true } },
      },
    }),
    db.capability.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    }),
  ]);

  return (
    <CapabilitiesManager
      initialTracks={skillTracks.map((track) => ({
        id: track.id,
        slug: track.slug,
        name: track.name,
        nameBn: track.nameBn,
        description: track.description,
        descriptionBn: track.descriptionBn,
        iconKey: track.iconKey,
        sortOrder: track.sortOrder,
        isVisible: track.isVisible,
        capabilityCount: track._count.capabilities,
      }))}
      initialCapabilities={capabilities.map((cap) => ({
        id: cap.id,
        name: cap.name,
        nameBn: cap.nameBn,
        tier: cap.tier,
        category: cap.category,
        categoryBn: cap.categoryBn,
        summary: cap.summary,
        summaryBn: cap.summaryBn,
        deliverables: cap.deliverables,
        deliverablesBn: cap.deliverablesBn,
        sortOrder: cap.sortOrder,
        trackId: cap.trackId,
      }))}
    />
  );
}
