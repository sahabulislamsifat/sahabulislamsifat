'use client';

import Link from 'next/link';
import Image from 'next/image';
import * as React from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Lock } from 'lucide-react';
import { SpotlightCard } from '@/components/motion/home-motion';
import { useLocale } from '@/components/providers/locale-provider';
import { MarkdownProse } from '@/components/shared/markdown-prose';
import { ReadingProgress } from '@/components/shared/reading-progress';
import { buttonVariants } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { MonoLabel, PageHeader, PageShell, TagList } from '@/components/ui/portfolio-primitives';
import { ProjectVisualFrame } from '@/components/work/project-media-and-links';
import { StackAnatomy } from '@/components/work/stack-anatomy';
import type { GitHubRepoStats } from '@/lib/github';
import { pickLocalizedText } from '@/lib/i18n/localize';
import { ARCHITECTURE_LAYERS, type ProjectCategory } from '@/lib/project-meta';
import type { PublicProjectDetail } from '@/lib/public-pages-data';
import { cn } from '@/lib/utils';

interface AdjacentProjectSummary {
  slug: string;
  title: string;
  titleBn?: string | null;
  category: ProjectCategory;
}

const LAYER_LABELS_BN: Record<(typeof ARCHITECTURE_LAYERS)[number], string> = {
  Interface: 'ইন্টারফেস',
  'Motion & 3D': 'মোশন ও 3D',
  API: 'এপিআই',
  Access: 'অ্যাক্সেস',
  Data: 'ডেটা',
  Release: 'রিলিজ',
};

function splitStructuredSections(markdown: string): Array<{
  heading: string;
  body: string;
}> {
  const sections: Array<{ heading: string; body: string }> = [];
  const normalized = markdown.replace(/\r\n/g, '\n').trim();
  const matches = Array.from(normalized.matchAll(/^##\s+(.+)$/gm));
  if (matches.length === 0) return sections;

  for (let i = 0; i < matches.length; i++) {
    const current = matches[i]!;
    const next = matches[i + 1];
    const start = (current.index ?? 0) + current[0].length;
    const end = next ? (next.index ?? normalized.length) : normalized.length;
    const heading = (current[1] ?? '').trim();
    const body = normalized.slice(start, end).trim();
    if (heading && body) {
      sections.push({ heading, body });
    }
  }
  return sections;
}

export function WorkDetailClient({
  project,
  previousProject,
  nextProject,
  projectIndex,
  totalCount,
  repoStats = null,
}: {
  project: PublicProjectDetail;
  previousProject: AdjacentProjectSummary | null;
  nextProject: AdjacentProjectSummary | null;
  projectIndex: number;
  totalCount: number;
  repoStats?: GitHubRepoStats | null;
}) {
  const { locale, messages } = useLocale();
  const isBn = locale === 'bn';
  const [activeGalleryImage, setActiveGalleryImage] = React.useState<string | null>(null);

  const title = pickLocalizedText(locale, project.title, project.titleBn);
  const tagline = pickLocalizedText(locale, project.tagline, project.taglineBn);
  const overview = pickLocalizedText(locale, project.overview, project.overviewBn);
  const role = pickLocalizedText(locale, project.role, project.roleBn);
  const productType = pickLocalizedText(locale, project.productType, project.productTypeBn);
  const caseStudyMd = pickLocalizedText(locale, project.caseStudyMd, project.caseStudyMdBn);

  const touchedSet = new Set(project.layersTouched.map((item) => item.trim().toLowerCase()));
  const structuredSections = splitStructuredSections(caseStudyMd);

  return (
    <PageShell width="wide" spacing="compact" data-page="work-detail">
      <ReadingProgress />

      {/* Top Breadcrumb Bar */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-line pb-4">
        <Link
          href="/work"
          className="inline-flex min-h-11 items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground transition-colors hover:text-foreground lg:min-h-8"
        >
          <ArrowLeft className="size-3.5" aria-hidden="true" />
          <span>{messages.workPage.backToWork}</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2.5">
          <span className="rounded-xs border border-line bg-surface-solid px-2 py-0.5 font-mono text-[10.5px] text-ink-soft">
            {productType}
          </span>
          <MonoLabel tone="muted" data-numeric="">
            {String(projectIndex).padStart(2, '0')} / {String(totalCount).padStart(2, '0')}
          </MonoLabel>
        </div>
      </div>

      {/* Hero Header */}
      <PageHeader
        eyebrow={`${messages.workPage.categoryLabels[project.category]} · ${productType} · ${role}`}
        title={title}
        description={tagline}
        className="mb-10 [overflow-wrap:anywhere]"
      >
        <div className="mt-6 flex flex-wrap items-center gap-2.5">
          {project.liveUrl ? (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(buttonVariants({ variant: 'default', size: 'sm' }), 'max-lg:min-h-11')}
            >
              <span>{messages.workPage.visitLiveSite}</span>
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </a>
          ) : null}

          {project.repoUrl ? (
            <a
              href={project.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(buttonVariants({ variant: 'outline', size: 'sm' }), 'max-lg:min-h-11')}
            >
              <span>{messages.workPage.inspectSource}</span>
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </a>
          ) : null}

          {!project.liveUrl && !project.repoUrl ? (
            <span className="inline-flex items-center gap-1.5 rounded-xs border border-line bg-surface-raised px-3 py-1 font-mono text-[11.5px] text-muted-foreground">
              <Lock className="size-3.5" aria-hidden="true" />
              <span>{messages.workPage.privateArchNotice}</span>
            </span>
          ) : null}
        </div>
      </PageHeader>

      {/* Hero Visual Frame & Layer Strip */}
      <section
        aria-label={isBn ? `${title}-এর আর্কিটেকচার প্রদর্শনী` : `${title} architecture visual`}
        data-interactive-surface=""
        data-reveal=""
        className="space-y-4"
      >
        <ProjectVisualFrame project={project} priority depth="hero" />

        <div className="flex flex-wrap items-center justify-between gap-3 px-1">
          <div className="flex flex-wrap items-center gap-2">
            {ARCHITECTURE_LAYERS.map((layer, index) => {
              const active = touchedSet.has(layer.toLowerCase());
              return (
                <span
                  key={layer}
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-xs border px-2.5 py-1 font-mono text-[10.5px]',
                    active
                      ? 'border-primary-text/30 bg-accent-soft text-primary-text'
                      : 'border-dashed border-line bg-transparent text-muted-foreground',
                  )}
                >
                  <span data-numeric="">0{index + 1}</span>
                  <span>{isBn ? LAYER_LABELS_BN[layer] : layer}</span>
                </span>
              );
            })}
          </div>

          <MonoLabel tone="muted">{messages.workPage.tiltHint}</MonoLabel>
        </div>
      </section>

      {project.galleryUrls.length > 0 ? (
        <section
          className="mt-12 space-y-5"
          aria-labelledby="project-gallery-heading"
          data-reveal=""
        >
          <div className="flex flex-wrap items-end justify-between gap-3 border-b border-line pb-3">
            <div>
              <MonoLabel tone="accent">{isBn ? 'প্রোডাক্ট ভিউ' : 'PRODUCT VIEWS'}</MonoLabel>
              <h2
                id="project-gallery-heading"
                className="m-0 mt-2 text-[clamp(1.35rem,2.4vw,1.8rem)] font-semibold tracking-[-0.025em] text-foreground"
              >
                {isBn ? 'ইন্টারফেস ও স্ক্রিনশট গ্যালারি' : 'Interface & Screenshot Gallery'}
              </h2>
            </div>
            <p className="m-0 font-mono text-[11px] text-muted-foreground">
              {project.galleryUrls.length}{' '}
              {isBn ? 'টি ছবি' : project.galleryUrls.length === 1 ? 'image' : 'images'}
            </p>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {project.galleryUrls.map((url, index) => (
              <button
                key={`${url}-${index}`}
                type="button"
                data-interactive-surface=""
                data-reveal=""
                onClick={() => setActiveGalleryImage(url)}
                aria-label={
                  isBn
                    ? `ছবি ${index + 1} বড় করে দেখুন`
                    : `View gallery image ${index + 1} full size`
                }
                className="group min-w-0 overflow-hidden rounded-xs border border-line bg-surface-solid p-1.5 text-left shadow-raised transition-[border-color,transform] hover:border-primary-line focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-text motion-safe:hover:-translate-y-0.5"
              >
                <span className="relative block aspect-[16/10] overflow-hidden rounded-xs bg-surface-raised">
                  <Image
                    src={url}
                    alt={`${title} — ${isBn ? 'স্ক্রিনশট' : 'screenshot'} ${index + 1}`}
                    fill
                    sizes="(max-width: 640px) 100vw, 50vw"
                    unoptimized
                    className="rounded-xs object-cover motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-[1.015]"
                  />
                </span>
              </button>
            ))}
          </div>
          <Dialog
            open={activeGalleryImage !== null}
            onOpenChange={(open) => {
              if (!open) setActiveGalleryImage(null);
            }}
          >
            <DialogContent className="max-w-6xl border-line bg-surface-solid p-3 sm:p-5">
              <DialogTitle className="sr-only">
                {isBn ? 'গ্যালারির ছবি' : 'Gallery image'}
              </DialogTitle>
              {activeGalleryImage ? (
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xs bg-black">
                  <Image
                    src={activeGalleryImage}
                    alt={`${title} ${isBn ? 'স্ক্রিনশট' : 'screenshot'}`}
                    fill
                    sizes="95vw"
                    unoptimized
                    className="rounded-xs object-contain"
                  />
                </div>
              ) : null}
            </DialogContent>
          </Dialog>
        </section>
      ) : null}

      {/* Two-Column Case Study Body */}
      <div className="mt-14 grid grid-cols-1 items-start gap-10 lg:grid-cols-[minmax(0,300px)_minmax(0,1fr)] lg:gap-12">
        {/* Sticky "At a glance" Spec Sidebar */}
        <aside className="rounded-xs border border-line bg-surface-solid p-6 shadow-raised lg:sticky lg:top-[calc(var(--dock-space-top)+16px)]">
          <MonoLabel tone="accent">{messages.workPage.atAGlance}</MonoLabel>

          <dl className="mt-5 space-y-4 text-[13.5px]">
            <div className="border-b border-line pb-3.5">
              <dt className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-muted-foreground">
                {messages.workPage.roleLabel}
              </dt>
              <dd className="mt-1 font-medium text-foreground [overflow-wrap:anywhere]">{role}</dd>
            </div>

            <div className="border-b border-line pb-3.5">
              <dt className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-muted-foreground">
                {messages.workPage.productTypeLabel}
              </dt>
              <dd className="mt-1 font-medium text-foreground [overflow-wrap:anywhere]">
                {productType} · {messages.workPage.categoryLabels[project.category]}
              </dd>
            </div>

            <div className="border-b border-line pb-3.5">
              <dt className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-muted-foreground">
                {messages.workPage.stackLabel}
              </dt>
              <dd className="mt-2">
                <TagList items={project.techStack} className="gap-1.5" />
              </dd>
            </div>

            <div>
              <dt className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-muted-foreground">
                {messages.workPage.linksLabel}
              </dt>
              <dd className="mt-2 space-y-2">
                {project.liveUrl ? (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-11 items-center justify-between gap-2 rounded-xs border border-line bg-surface-raised px-3 py-2 font-mono text-[12px] text-foreground transition-colors hover:border-line-strong hover:text-primary-text"
                  >
                    <span>{messages.workPage.livePlatform}</span>
                    <ArrowUpRight className="size-3.5" aria-hidden="true" />
                  </a>
                ) : null}

                {project.repoUrl ? (
                  <a
                    href={project.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-11 items-center justify-between gap-2 rounded-xs border border-line bg-surface-raised px-3 py-2 font-mono text-[12px] text-foreground transition-colors hover:border-line-strong hover:text-primary-text"
                  >
                    <span>{messages.workPage.openSourceRepo}</span>
                    <ArrowUpRight className="size-3.5" aria-hidden="true" />
                  </a>
                ) : null}

                {repoStats ? (
                  <p className="font-mono text-[11px] text-primary-text tabular-nums">
                    GitHub · {repoStats.stars} {messages.github.starsSuffix} · {repoStats.forks}{' '}
                    {messages.github.forksSuffix}
                    {repoStats.language ? ` · ${repoStats.language}` : ''}
                  </p>
                ) : null}

                {!project.liveUrl && !project.repoUrl ? (
                  <p className="font-mono text-[11.5px] text-muted-foreground">
                    {isBn
                      ? 'সোর্স রিপোজিটরি এবং লাইভ ডিপ্লয়মেন্ট প্রাইভেট রাখা হয়েছে।'
                      : 'Source repository & live deployment remain private.'}
                  </p>
                ) : null}
              </dd>
            </div>
          </dl>
        </aside>

        {/* Right 4-Section Structured Architecture Breakdown & Stack Anatomy */}
        <div className="min-w-0 space-y-8">
          <div
            className="rounded-xs border border-line bg-surface-solid p-5 shadow-raised md:p-6 lg:p-8"
            data-interactive-surface=""
            data-reveal=""
          >
            <MonoLabel tone="accent">{isBn ? 'সংক্ষিপ্ত সারসংক্ষেপ' : 'Summary brief'}</MonoLabel>
            <p className="mt-3 text-[16px] leading-[1.72] text-foreground">{overview}</p>
          </div>

          <StackAnatomy
            projectTitle={title}
            layersTouched={project.layersTouched}
            techStack={project.techStack}
          />

          {structuredSections.length > 0 ? (
            <div className="space-y-5 [overflow-wrap:anywhere] [&_pre]:max-w-full [&_pre]:overflow-x-auto [&_table]:block [&_table]:max-w-full [&_table]:overflow-x-auto [&_a]:[overflow-wrap:anywhere] [&_code]:[overflow-wrap:anywhere]">
              {structuredSections.map((sec, idx) => (
                <article
                  key={`${sec.heading}-${idx}`}
                  data-interactive-surface=""
                  data-reveal=""
                  className="rounded-xs border border-line bg-surface-solid p-6 shadow-raised sm:p-7"
                >
                  <div className="mb-4 flex items-center gap-2.5 border-b border-line pb-3">
                    <span className="rounded-xs bg-primary-soft px-2 py-0.5 font-mono text-[10.5px] font-semibold text-primary-text tabular-nums">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <h2 className="m-0 text-[1.15rem] font-semibold tracking-[-0.02em] text-foreground">
                      {sec.heading}
                    </h2>
                  </div>
                  <MarkdownProse content={sec.body} />
                </article>
              ))}
            </div>
          ) : (
            <article
              className="border-t border-line pt-10 [overflow-wrap:anywhere] [&_pre]:max-w-full [&_pre]:overflow-x-auto [&_table]:block [&_table]:max-w-full [&_table]:overflow-x-auto [&_a]:[overflow-wrap:anywhere] [&_code]:[overflow-wrap:anywhere]"
              data-reveal=""
            >
              <MarkdownProse content={caseStudyMd} />
            </article>
          )}
        </div>
      </div>

      {/* Bottom Case Study Switcher */}
      <nav
        aria-label={isBn ? 'পূর্ববর্তী ও পরবর্তী কেস স্টাডি' : 'Adjacent case studies'}
        className="mt-16 grid grid-cols-1 gap-4 border-t border-line pt-10 md:grid-cols-2"
      >
        {previousProject ? (
          <SpotlightCard className="group relative p-6">
            <MonoLabel tone="muted">
              <span className="inline-flex items-center gap-1.5">
                <ArrowLeft className="size-3.5" aria-hidden="true" />
                <span>{messages.workPage.previousProject}</span>
              </span>
            </MonoLabel>
            <h3 className="mt-2.5 text-headline text-foreground transition-colors group-hover:text-primary-text">
              <Link
                href={`/work/${previousProject.slug}`}
                className="after:absolute after:inset-0 focus:outline-none"
              >
                {pickLocalizedText(locale, previousProject.title, previousProject.titleBn)}
              </Link>
            </h3>
            <p className="mt-1 font-mono text-[11px] text-muted-foreground">
              {messages.workPage.categoryLabels[previousProject.category]}
            </p>
          </SpotlightCard>
        ) : (
          <div />
        )}

        {nextProject ? (
          <SpotlightCard className="group relative p-6 md:text-right">
            <MonoLabel tone="accent" className="md:justify-end">
              <span className="inline-flex items-center gap-1.5">
                <span>{messages.workPage.nextProject}</span>
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </span>
            </MonoLabel>
            <h3 className="mt-2.5 text-headline text-foreground transition-colors group-hover:text-primary-text">
              <Link
                href={`/work/${nextProject.slug}`}
                className="after:absolute after:inset-0 focus:outline-none"
              >
                {pickLocalizedText(locale, nextProject.title, nextProject.titleBn)}
              </Link>
            </h3>
            <p className="mt-1 font-mono text-[11px] text-muted-foreground">
              {messages.workPage.categoryLabels[nextProject.category]}
            </p>
          </SpotlightCard>
        ) : null}
      </nav>
    </PageShell>
  );
}
