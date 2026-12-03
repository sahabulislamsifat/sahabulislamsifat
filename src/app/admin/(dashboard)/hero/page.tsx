import { HeroEditor } from "@/components/admin/site-config-editors";
import { requireAdminPageSession } from "@/lib/admin-auth-guard";
import { getOrInitializeSiteConfigRow } from "@/lib/admin-mutations";

export const dynamic = "force-dynamic";

export default async function AdminHeroPage() {
  await requireAdminPageSession();
  const config = await getOrInitializeSiteConfigRow();

  return (
    <HeroEditor
      initialHero={config.draftPayload.hero}
      initialLayers={config.draftPayload.stackLayers}
      initialQuoteBand={config.draftPayload.quoteBand}
      initialVentures={config.draftPayload.ventures}
      initialBilingualOverrides={config.draftPayload.bilingualOverrides}
    />
  );
}
