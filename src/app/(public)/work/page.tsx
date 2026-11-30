import type { Metadata } from "next";
import { WorkIndexClient } from "@/components/work/work-index-client";
import { getWorkIndexData } from "@/lib/public-pages-data";
import { buildPublicPageMetadata, getLiveSeoContext } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const { siteConfig, siteUrl } = await getLiveSeoContext();

  return buildPublicPageMetadata({
    title: "Work",
    description: `Selected production web platforms, multi-tenant SaaS systems, creative studio builds, and 3D interfaces by ${siteConfig.identity.fullName}.`,
    path: "/work",
    siteConfig,
    siteUrl,
  });
}

export default async function WorkPage() {
  const { projects } = await getWorkIndexData();

  return (
    <main className="mx-auto max-w-[1160px] px-5 pt-12 pb-24 sm:px-8 lg:pt-16 lg:pb-28">
      <header className="mb-10 max-w-3xl space-y-4">
        <p className="font-mono text-[11px] tracking-[0.14em] text-text-muted uppercase">
          WORK · SELECTED BUILDS
        </p>
        <h1 className="text-[clamp(2.25rem,4.4vw,3.75rem)] leading-[1.06] font-bold tracking-[-0.04em] text-text-primary">
          Production web platforms, systems, and 3D interfaces.
        </h1>
        <p className="max-w-[62ch] text-[15.5px] leading-[1.65] text-text-secondary sm:text-[16.5px]">
          Five verified projects spanning full-stack travel architecture,
          multi-tenant SaaS systems, creative studio engineering, marketplace
          workflows, and 60fps interactive 3D graphics.
        </p>
      </header>

      <WorkIndexClient projects={projects} />
    </main>
  );
}
