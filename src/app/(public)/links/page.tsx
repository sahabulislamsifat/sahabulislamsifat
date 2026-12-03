import type { Metadata } from "next";
import { LinksDirectory } from "@/components/links/links-directory";
import { LocalizedPageHeader } from "@/components/shared/localized-page-header";
import { PageShell } from "@/components/ui/portfolio-primitives";
import { resolveSurfaceImageUrl } from "@/lib/avatar";
import { getGitHubSnapshot } from "@/lib/github";
import { getLinksPageData } from "@/lib/public-pages-data";
import { buildPublicPageMetadata, getLiveSeoContext } from "@/lib/seo";
import { BN_MESSAGES, EN_MESSAGES } from "@/lib/i18n/messages";

export async function generateMetadata(): Promise<Metadata> {
  const { siteConfig, siteUrl } = await getLiveSeoContext();

  return buildPublicPageMetadata({
    title: "Links",
    description: `Direct channels, repositories, and shipped web platforms maintained by ${siteConfig.identity.fullName}.`,
    path: "/links",
    siteConfig,
    siteUrl,
  });
}

export const dynamic = "force-dynamic";

export default async function LinksPage() {
  const [{ siteConfig, profileLinks, visitorCount }, githubSnapshot] = await Promise.all([
    getLinksPageData(),
    getGitHubSnapshot(),
  ]);

  return (
    <PageShell width="wide" spacing="compact" data-page="links">
      <LocalizedPageHeader
        enEyebrow={EN_MESSAGES.linksPage.eyebrow}
        bnEyebrow={BN_MESSAGES.linksPage.eyebrow}
        enTitle={EN_MESSAGES.linksPage.title}
        bnTitle={BN_MESSAGES.linksPage.title}
        enDescription={EN_MESSAGES.linksPage.description}
        bnDescription={BN_MESSAGES.linksPage.description}
      />

      <LinksDirectory
        identity={{
          ...siteConfig.identity,
          titleBn: siteConfig.bilingualOverrides.identityTitleBn,
          locationBn: siteConfig.bilingualOverrides.identityLocationBn,
          statusLabelBn: siteConfig.bilingualOverrides.identityStatusBn,
          avatarUrl: resolveSurfaceImageUrl(siteConfig, "linksPortraitUrl"),
        }}
        contact={{
          ...siteConfig.contact,
          availabilityNoteBn: siteConfig.contact.availabilityNoteBn,
        }}
        siteUrl={siteConfig.seo.siteUrl}
        profileLinks={profileLinks}
        visitorCount={visitorCount}
        githubSnapshot={githubSnapshot}
      />
    </PageShell>
  );
}
