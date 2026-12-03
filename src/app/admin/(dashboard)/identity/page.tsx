import { IdentityEditor } from "@/components/admin/site-config-editors";
import { requireAdminPageSession } from "@/lib/admin-auth-guard";
import { getOrInitializeSiteConfigRow } from "@/lib/admin-mutations";
import { db } from "@/lib/db";
import { parseEncryptionKey } from "@/lib/totp";

export const dynamic = "force-dynamic";

function isEncryptionKeyReady(): boolean {
  try {
    parseEncryptionKey(process.env.TOTP_ENCRYPTION_KEY);
    return true;
  } catch {
    return false;
  }
}

export default async function AdminIdentityPage() {
  const session = await requireAdminPageSession();
  const [config, media] = await Promise.all([
    getOrInitializeSiteConfigRow(),
    db.mediaAsset.findMany({
      orderBy: { createdAt: "desc" },
      select: { id: true, url: true, filename: true },
    }),
  ]);

  return (
    <IdentityEditor
      initialIdentity={config.draftPayload.identity}
      initialBilingualOverrides={config.draftPayload.bilingualOverrides}
      mediaOptions={media}
      totpEnabled={session.totpEnabled}
      totpKeyConfigured={isEncryptionKeyReady()}
    />
  );
}
