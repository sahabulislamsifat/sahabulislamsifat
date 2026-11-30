import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CapabilitiesMatrix } from "@/components/shared/capabilities-matrix";
import { MarkdownProse } from "@/components/shared/markdown-prose";
import { StoryChapterNav } from "@/components/story/story-chapter-nav";
import { getStoryPageData } from "@/lib/public-pages-data";
import { buildPublicPageMetadata, getLiveSeoContext } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const { siteConfig, siteUrl } = await getLiveSeoContext();

  return buildPublicPageMetadata({
    title: "Story",
    description: `Engineering narrative, product thinking, and capability matrix of ${siteConfig.identity.fullName}.`,
    path: "/story",
    siteConfig,
    siteUrl,
  });
}

export default async function StoryPage() {
  const { siteConfig, chapters, capabilities } = await getStoryPageData();

  return (
    <main className="mx-auto max-w-[1160px] px-5 pt-12 pb-24 sm:px-8 lg:pt-16 lg:pb-28">
      <header className="mb-12 max-w-3xl space-y-4">
        <p className="font-mono text-[11px] tracking-[0.14em] text-text-muted uppercase">
          STORY · NARRATIVE &amp; CRAFT
        </p>
        <h1 className="text-[clamp(2.25rem,4.4vw,3.75rem)] leading-[1.06] font-bold tracking-[-0.04em] text-text-primary">
          How I think about software, design, and growing through every build.
        </h1>
        <p className="max-w-[62ch] text-[15.5px] leading-[1.65] text-text-secondary sm:text-[16.5px]">
          {siteConfig.identity.philosophy}
        </p>
      </header>

      {/* 2-Column Editorial Story Layout */}
      <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
        <aside className="lg:sticky lg:top-28 lg:col-span-4">
          <StoryChapterNav
            chapters={chapters.map((chapter) => ({
              chapterNumber: chapter.chapterNumber,
              eyebrow: chapter.eyebrow,
              title: chapter.title,
            }))}
          />
        </aside>

        <div className="space-y-8 lg:col-span-8">
          {chapters.map((chapter) => (
            <section
              key={chapter.chapterNumber}
              id={`chapter-${chapter.chapterNumber}`}
              data-story-chapter={chapter.chapterNumber}
              className="scroll-mt-28 rounded-sm border border-border-subtle bg-surface p-6 shadow-card sm:p-8"
            >
              <p className="font-mono text-[11px] tracking-[0.14em] text-accent uppercase">
                {chapter.eyebrow}
              </p>

              <h2 className="mt-2 text-2xl font-bold tracking-[-0.03em] text-text-primary sm:text-3xl">
                {chapter.title}
              </h2>

              <MarkdownProse content={chapter.bodyMd} className="mt-5" />

              {/* Accented Pullout Reflection Card */}
              <div className="mt-6 rounded-sm border border-border-subtle border-l-2 border-l-accent bg-subtle p-4 sm:p-5">
                <div className="font-mono text-[10px] tracking-[0.14em] text-text-muted uppercase">
                  {chapter.takeawayLabel}
                </div>
                <p className="mt-1.5 max-w-[58ch] text-sm leading-relaxed font-medium text-text-primary sm:text-[15px]">
                  &ldquo;{chapter.takeawayQuote}&rdquo;
                </p>
              </div>
            </section>
          ))}
        </div>
      </div>

      {/* Compact Honest 3-Tier Capabilities Breakdown */}
      <section
        aria-labelledby="capabilities-heading"
        className="mt-20 border-t border-border-subtle pt-16"
      >
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-2">
            <p className="font-mono text-[11px] tracking-[0.14em] text-text-muted uppercase">
              CAPABILITIES · HONEST TIERING
            </p>
            <h2
              id="capabilities-heading"
              className="text-[clamp(1.75rem,3.2vw,2.75rem)] leading-[1.1] font-bold tracking-[-0.035em] text-text-primary"
            >
              What I use daily, ship in projects, and explore next.
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/now"
              className="inline-flex items-center gap-1.5 rounded-sm border border-border-subtle bg-surface px-3 py-1.5 text-xs font-medium text-text-primary transition-colors hover:border-border-strong hover:bg-surface-hover"
            >
              <span>See /now</span>
              <ArrowRight className="size-3.5 text-accent" />
            </Link>
            <Link
              href="/work"
              className="inline-flex items-center gap-1.5 rounded-sm border border-border-subtle bg-surface px-3 py-1.5 text-xs font-medium text-text-primary transition-colors hover:border-border-strong hover:bg-surface-hover"
            >
              <span>Browse projects</span>
              <ArrowRight className="size-3.5 text-accent" />
            </Link>
          </div>
        </div>

        <CapabilitiesMatrix capabilities={capabilities} />
      </section>
    </main>
  );
}
