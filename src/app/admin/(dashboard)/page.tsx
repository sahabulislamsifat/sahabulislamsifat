import { OverviewDashboard } from "@/components/admin/overview-dashboard";
import { requireAdminPageSession } from "@/lib/admin-auth-guard";
import { getAdminOverviewData } from "@/lib/admin-data";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  await requireAdminPageSession();
  const initialData = await getAdminOverviewData("7d");

  return <OverviewDashboard initialData={initialData} />;
}
