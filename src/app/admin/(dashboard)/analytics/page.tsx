import { redirect } from "next/navigation";
import { requireAdminPageSession } from "@/lib/admin-auth-guard";

export const dynamic = "force-dynamic";

export default async function AdminAnalyticsRedirectPage() {
  await requireAdminPageSession();
  redirect("/admin/telemetry");
}
