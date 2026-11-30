import { CapabilitiesManager } from "@/components/admin/capabilities-manager";
import { requireAdminPageSession } from "@/lib/admin-auth-guard";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminCapabilitiesPage() {
  await requireAdminPageSession();
  const capabilities = await db.capability.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
  });

  return (
    <CapabilitiesManager
      initialCapabilities={capabilities.map((cap) => ({
        id: cap.id,
        name: cap.name,
        tier: cap.tier,
        category: cap.category,
        sortOrder: cap.sortOrder,
      }))}
    />
  );
}
