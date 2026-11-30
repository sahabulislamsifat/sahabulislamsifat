import { ActivityLogViewer } from "@/components/admin/activity-log-viewer";
import { requireAdminPageSession } from "@/lib/admin-auth-guard";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminActivityPage() {
  await requireAdminPageSession();
  const logs = await db.activityLog.findMany({
    orderBy: { createdAt: "desc" },
    take: 150,
  });

  return (
    <ActivityLogViewer
      initialLogs={logs.map((entry) => ({
        id: entry.id,
        action: entry.action,
        target: entry.target,
        summary: entry.summary,
        createdAt: entry.createdAt.toISOString(),
      }))}
    />
  );
}
