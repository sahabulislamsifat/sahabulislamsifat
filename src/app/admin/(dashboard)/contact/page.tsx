import { ContactEditor } from "@/components/admin/site-config-editors";
import { requireAdminPageSession } from "@/lib/admin-auth-guard";
import { getOrInitializeSiteConfigRow } from "@/lib/admin-mutations";

export const dynamic = "force-dynamic";

export default async function AdminContactPage() {
  await requireAdminPageSession();
  const config = await getOrInitializeSiteConfigRow();

  return (
    <ContactEditor
      initialContact={config.draftPayload.contact}
      initialGlobalPresence={config.draftPayload.globalPresence}
    />
  );
}
