import type { Metadata } from "next";
import { LinksDirectory } from "@/components/links/links-directory";
import { getLinksPageData } from "@/lib/public-pages-data";
import { buildPublicPageMetadata, getLiveSeoContext } from "@/lib/seo";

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

export default async function LinksPage() {
  const { siteConfig, profileLinks } = await getLinksPageData();

  return (
    <main className="mx-auto max-w-[1160px] px-5 pt-12 pb-24 sm:px-8 lg:pt-16 lg:pb-28">
      <div className="mb-10 max-w-2xl space-y-3">
        <p className="font-mono text-[11px] tracking-[0.14em] text-text-muted uppercase">
          LINKS · SELF-HOSTED HUB
        </p>
        <p className="max-w-[62ch] text-[15.5px] leading-[1.65] text-text-secondary sm:text-[16.5px]">
          Direct channels, repositories, and shipped web platforms maintained by{" "}
          {siteConfig.identity.fullName}.
        </p>
      </div>

      <LinksDirectory
        identity={siteConfig.identity}
        contact={siteConfig.contact}
        siteUrl={siteConfig.seo.siteUrl}
        profileLinks={profileLinks}
      />
    </main>
  );
}
