import type { Metadata } from "next";
import { ArchitecturePillarsDemo } from "@/components/home/architecture-pillars-demo";
import { BentoOverview } from "@/components/home/bento-overview";
import { ContactSplitCard } from "@/components/home/contact-split-card";
import { HeroSection } from "@/components/home/hero-section";
import { PathTimeline } from "@/components/home/path-timeline";
import { WorkShowcase } from "@/components/home/work-showcase";
import { getHomeData } from "@/lib/home-data";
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

export default async function HomePage() {
  const data = await getHomeData();

  return (
    <main className="mx-auto w-full max-w-[1160px] px-5 sm:px-8">
      <HeroSection siteConfig={data.siteConfig} />
      <BentoOverview data={data} />
      <WorkShowcase projects={data.projects} />
      <PathTimeline
        experiences={data.experiences}
        stackLayers={data.siteConfig.stackLayers}
      />
      <ArchitecturePillarsDemo />
      <ContactSplitCard
        contact={data.siteConfig.contact}
        profileLinks={data.profileLinks}
      />
    </main>
  );
}
