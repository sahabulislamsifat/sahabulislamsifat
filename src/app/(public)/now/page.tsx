import type { Metadata } from "next";
import { NowClient } from "@/components/now/now-client";
import { PageShell } from "@/components/ui/portfolio-primitives";
import { getGitHubSnapshot } from "@/lib/github";
import { getNowPageData } from "@/lib/public-pages-data";
import { buildPublicPageMetadata, getLiveSeoContext } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const { siteConfig, siteUrl } = await getLiveSeoContext();

  return buildPublicPageMetadata({
    title: "Now",
    description: `What ${siteConfig.identity.fullName} is actively building, exploring, and studying right now.`,
    path: "/now",
    siteConfig,
    siteUrl,
  });
}

export const dynamic = "force-dynamic";

const MONTH_FORMATTER_EN = new Intl.DateTimeFormat("en-US", {
  timeZone: "Asia/Dhaka",
  month: "short",
  year: "numeric",
});

const MONTH_FORMATTER_BN = new Intl.DateTimeFormat("bn-BD", {
  timeZone: "Asia/Dhaka",
  month: "short",
  year: "numeric",
});

function formatSnapshotDate(isoString: string): { en: string; bn: string } {
  const parsed = new Date(isoString);
  if (Number.isNaN(parsed.getTime())) {
    return { en: "Dec 2026", bn: "ডিসেম্বর ২০২৬" };
  }
  return {
    en: MONTH_FORMATTER_EN.format(parsed),
    bn: MONTH_FORMATTER_BN.format(parsed),
  };
}

export default async function NowPage() {
  const [{ siteConfig, publishedAt, entries, visitorCount }, githubSnapshot] =
    await Promise.all([getNowPageData(), getGitHubSnapshot()]);
  const snapshot = formatSnapshotDate(publishedAt);

  return (
    <PageShell width="default" spacing="compact" data-page="now">
      <NowClient
        siteConfig={siteConfig}
        snapshotLabel={snapshot.en}
        snapshotLabelBn={snapshot.bn}
        entries={entries}
        visitorCount={visitorCount}
        githubSnapshot={githubSnapshot}
      />
    </PageShell>
  );
}
