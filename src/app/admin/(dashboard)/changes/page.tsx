import { DraftDiffViewer } from "@/components/admin/draft-diff-viewer";
import { requireAdminPageSession } from "@/lib/admin-auth-guard";
import { getAdminChangesData } from "@/lib/admin-data";

export const dynamic = "force-dynamic";

export default async function AdminChangesPage() {
  await requireAdminPageSession();
  const initialChanges = await getAdminChangesData();

  return <DraftDiffViewer initialChanges={initialChanges} />;
}
