import { Suspense } from "react";
import type { Metadata } from "next";
import { BentoOverview } from "@/components/home/bento-overview";
import { DeferredHomeSections } from "@/components/home/deferred-home-sections";
import { HeroSection } from "@/components/home/hero-section";
import { getHomeData, getHomeHeroConfig, type HomeData } from "@/lib/home-data";
import { buildPublicPageMetadata, getLiveSeoContext } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const { siteConfig, siteUrl } = await getLiveSeoContext();

  return buildPublicPageMetadata({
    absoluteTitle: siteConfig.seo.title,
    description: siteConfig.seo.description,
    path: "/",
    siteConfig,
    siteUrl,
  });
}

export const dynamic = "force-dynamic";

async function HomeContentSections({
  dataPromise,
}: {
  dataPromise: Promise<HomeData>;
}) {
  const data = await dataPromise;

  return (
    <>
      <BentoOverview data={data} />
      <DeferredHomeSections
        projects={data.projects}
        totalPublishedProjects={data.totalPublishedProjects}
        experiences={data.experiences}
        profileLinks={data.profileLinks}
        stackLayers={data.siteConfig.stackLayers}
        quoteBand={data.siteConfig.quoteBand}
        quoteTextBn={data.siteConfig.bilingualOverrides.quoteTextBn}
        contact={data.siteConfig.contact}
      />
    </>
  );
}

function HomeContentFallback() {
  return (
    <div aria-busy="true" aria-hidden="true" className="space-y-14">
      <section className="space-y-5">
        <div className="h-5 w-36 animate-pulse rounded-xs bg-surface-solid/65" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="h-64 animate-pulse rounded-sm border border-line bg-surface-solid/55" />
          <div className="h-64 animate-pulse rounded-sm border border-line bg-surface-solid/45" />
          <div className="h-64 animate-pulse rounded-sm border border-line bg-surface-solid/50" />
        </div>
      </section>
      <section className="space-y-5">
        <div className="h-5 w-52 animate-pulse rounded-xs bg-surface-solid/65" />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="h-44 animate-pulse rounded-sm border border-line bg-surface-solid/50" />
          <div className="h-44 animate-pulse rounded-sm border border-line bg-surface-solid/45" />
          <div className="h-44 animate-pulse rounded-sm border border-line bg-surface-solid/55" />
        </div>
      </section>
    </div>
  );
}

export default async function HomePage() {
  const dataPromise = getHomeData();
  const siteConfig = await getHomeHeroConfig();

  return (
    <main className="mx-auto w-full min-w-0 max-w-[calc(var(--page-max)+2*var(--page-gutter))] px-(--page-gutter)">
      <HeroSection siteConfig={siteConfig} />
      <Suspense fallback={<HomeContentFallback />}>
        <HomeContentSections dataPromise={dataPromise} />
      </Suspense>
    </main>
  );
}
