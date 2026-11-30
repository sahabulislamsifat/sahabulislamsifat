import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight, Lock } from "lucide-react";
import { MarkdownProse } from "@/components/shared/markdown-prose";
import { ProjectVisualFrame } from "@/components/work/project-media-and-links";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PROJECT_CATEGORY_LABEL } from "@/lib/project-meta";
import {
  getProjectDetailBySlug,
  getProjectStaticSlugs,
} from "@/lib/public-pages-data";
import { buildPublicPageMetadata, getLiveSeoContext } from "@/lib/seo";

export async function generateStaticParams() {
  const slugs = await getProjectStaticSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const [detail, { siteConfig, siteUrl }] = await Promise.all([
    getProjectDetailBySlug(slug),
    getLiveSeoContext(),
  ]);

  if (!detail) {
    return {
      title: "Project Not Found",
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  return buildPublicPageMetadata({
    title: `${detail.project.title} — Work`,
    description: detail.project.tagline,
    path: `/work/${detail.project.slug}`,
    siteConfig,
    siteUrl,
    imageUrl: detail.project.coverMedia?.url ?? null,
    useRouteOgImage: true,
  });
}

export default async function ProjectCaseStudyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const detail = await getProjectDetailBySlug(slug);

  if (!detail) {
    notFound();
  }

  const { project, previousProject, nextProject } = detail;

  return (
    <main className="mx-auto max-w-[1160px] px-5 pt-12 pb-24 sm:px-8 lg:pt-16 lg:pb-28">
      {/* Top Breadcrumb Navigation */}
      <div className="mb-8 flex items-center justify-between gap-4">
        <Link
          href="/work"
          className="inline-flex items-center gap-2 rounded-sm border border-border-subtle bg-surface px-3 py-1.5 font-mono text-xs text-text-secondary transition-colors hover:border-border-strong hover:bg-surface-hover hover:text-text-primary"
        >
          <ArrowLeft className="size-3.5 text-accent" />
          <span>Back to Work</span>
        </Link>

        <span className="font-mono text-[11px] tracking-[0.12em] text-text-muted uppercase">
          CASE STUDY · {PROJECT_CATEGORY_LABEL[project.category]}
        </span>
      </div>

      {/* Case Study Hero Header */}
      <header className="space-y-5">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex items-center gap-2 rounded-full border border-border-subtle bg-surface px-3 py-1 font-mono text-[11px] text-text-primary">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-accent" />
            <span>{project.statusLabel}</span>
          </div>
          <span className="font-mono text-xs text-text-muted">
            {project.role}
          </span>
        </div>

        <h1 className="max-w-4xl text-[clamp(2.25rem,4.4vw,3.75rem)] leading-[1.06] font-bold tracking-[-0.04em] text-text-primary">
          {project.title}
        </h1>

        <p className="max-w-[62ch] text-[15.5px] leading-[1.65] text-text-secondary sm:text-[16.5px]">
          {project.tagline}
        </p>

        {/* Conditional External Links */}
        <div className="flex flex-wrap items-center gap-3 pt-1">
          {project.liveUrl && (
            <Button asChild size="lg">
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span>Live Site</span>
                <ArrowUpRight className="size-4" />
              </a>
            </Button>
          )}

          {project.repoUrl && (
            <Button asChild variant="outline" size="lg">
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span>GitHub Repo</span>
                <ArrowUpRight className="size-4 text-text-muted" />
              </a>
            </Button>
          )}

          {project.liveUrl && !project.repoUrl && (
            <span className="inline-flex items-center gap-1.5 rounded-sm border border-border-subtle bg-subtle px-3 py-2 font-mono text-xs text-text-muted">
              <Lock className="size-3.5" />
              <span>Private Repository</span>
            </span>
          )}

          {!project.liveUrl && !project.repoUrl && (
            <span className="inline-flex items-center gap-1.5 rounded-sm border border-border-subtle bg-subtle px-3 py-2 font-mono text-xs text-text-muted">
              <Lock className="size-3.5" />
              <span>Private Architecture Case Study</span>
            </span>
          )}
        </div>
      </header>

      {/* Full-Width Showcase Frame (Uploaded R2 Image or Bespoke Schematic) */}
      <div className="mt-10 rounded-sm border border-border-subtle bg-surface p-4 shadow-card sm:p-6">
        <ProjectVisualFrame project={project} priority className="min-h-[260px]" />
      </div>

      {/* Metadata Strip */}
      <section
        aria-label="Project technical metadata"
        className="mt-6 grid grid-cols-1 gap-4 rounded-sm border border-border-subtle bg-surface p-5 shadow-card md:grid-cols-12"
      >
        <div className="space-y-1 md:col-span-3">
          <div className="font-mono text-[10px] tracking-[0.12em] text-text-muted uppercase">
            Role
          </div>
          <div className="text-sm font-medium text-text-primary">
            {project.role}
          </div>
        </div>

        <div className="space-y-1 md:col-span-2">
          <div className="font-mono text-[10px] tracking-[0.12em] text-text-muted uppercase">
            Category
          </div>
          <div className="text-sm font-medium text-text-primary">
            {PROJECT_CATEGORY_LABEL[project.category]}
          </div>
        </div>

        <div className="space-y-1 md:col-span-2">
          <div className="font-mono text-[10px] tracking-[0.12em] text-text-muted uppercase">
            Status
          </div>
          <div className="text-sm font-medium text-text-primary">
            {project.statusLabel}
          </div>
        </div>

        <div className="space-y-2 md:col-span-5">
          <div className="font-mono text-[10px] tracking-[0.12em] text-text-muted uppercase">
            Layers Touched
          </div>
          <div className="flex flex-wrap gap-1.5">
            {project.layersTouched.map((layer) => (
              <span
                key={layer}
                className="rounded-sm border border-accent/35 bg-accent-soft px-2 py-0.5 font-mono text-[11px] text-accent"
              >
                {layer}
              </span>
            ))}
          </div>
        </div>

        <div className="space-y-2 border-t border-border-subtle pt-4 md:col-span-12">
          <div className="font-mono text-[10px] tracking-[0.12em] text-text-muted uppercase">
            Tech Stack
          </div>
          <div className="flex flex-wrap gap-1.5">
            {project.techStack.map((tech) => (
              <Badge
                key={tech}
                variant="secondary"
                className="rounded-sm font-mono text-[11px]"
              >
                {tech}
              </Badge>
            ))}
          </div>
        </div>
      </section>

      {/* Editorial Case Study Prose */}
      <article className="mt-10 rounded-sm border border-border-subtle bg-surface p-6 shadow-card sm:p-8 lg:p-10">
        <div className="mb-6 border-b border-border-subtle pb-4">
          <p className="font-mono text-[11px] tracking-[0.14em] text-text-muted uppercase">
            ENGINEERING BREAKDOWN
          </p>
          <p className="mt-2 max-w-[62ch] text-sm leading-relaxed text-text-secondary">
            {project.overview}
          </p>
        </div>

        <MarkdownProse content={project.caseStudyMd} />
      </article>

      {/* Previous / Next Project Navigation */}
      <nav
        aria-label="Adjacent project case studies"
        className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2"
      >
        {previousProject ? (
          <Link
            href={`/work/${previousProject.slug}`}
            className="group flex flex-col justify-between rounded-sm border border-border-subtle bg-surface p-5 shadow-card transition-colors hover:border-border-strong hover:bg-surface-hover"
          >
            <div className="flex items-center gap-2 font-mono text-[11px] text-text-muted uppercase">
              <ArrowLeft className="size-3.5 text-accent transition-transform group-hover:-translate-x-0.5" />
              <span>Previous project</span>
            </div>
            <div className="mt-3">
              <div className="text-base font-semibold tracking-tight text-text-primary group-hover:text-accent">
                {previousProject.title}
              </div>
              <div className="mt-1 font-mono text-[11px] text-text-muted">
                {PROJECT_CATEGORY_LABEL[previousProject.category]}
              </div>
            </div>
          </Link>
        ) : (
          <div className="hidden sm:block" />
        )}

        {nextProject ? (
          <Link
            href={`/work/${nextProject.slug}`}
            className="group flex flex-col justify-between rounded-sm border border-border-subtle bg-surface p-5 text-left shadow-card transition-colors hover:border-border-strong hover:bg-surface-hover sm:text-right"
          >
            <div className="flex items-center gap-2 font-mono text-[11px] text-text-muted uppercase sm:justify-end">
              <span>Next project</span>
              <ArrowRight className="size-3.5 text-accent transition-transform group-hover:translate-x-0.5" />
            </div>
            <div className="mt-3">
              <div className="text-base font-semibold tracking-tight text-text-primary group-hover:text-accent">
                {nextProject.title}
              </div>
              <div className="mt-1 font-mono text-[11px] text-text-muted">
                {PROJECT_CATEGORY_LABEL[nextProject.category]}
              </div>
            </div>
          </Link>
        ) : (
          <div className="hidden sm:block" />
        )}
      </nav>
    </main>
  );
}
