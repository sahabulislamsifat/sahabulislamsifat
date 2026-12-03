import { TelemetryDashboard } from "@/components/admin/telemetry-dashboard";
import { requireAdminPageSession } from "@/lib/admin-auth-guard";
import { getAdminTelemetryData } from "@/lib/admin-data";

export const dynamic = "force-dynamic";

export default async function AdminTelemetryPage() {
  await requireAdminPageSession();
  const initialData = await getAdminTelemetryData("7d");

  return <TelemetryDashboard initialData={initialData} />;
}
