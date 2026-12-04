"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Lock } from "lucide-react";
import { SpotlightCard } from "@/components/motion/home-motion";
import { useLocale } from "@/components/providers/locale-provider";
import { useStickyStackDeck } from "@/components/home/use-sticky-stack";
import { buttonVariants } from "@/components/ui/button";
import {
  ArchitecturalCorners,
  EmptyState,
  MonoLabel,
  Section,
  SectionHeading,
  StatusBadge,
  TagList,
} from "@/components/ui/portfolio-primitives";
import type { HomeProject } from "@/lib/home-data";
import { pickLocalizedText } from "@/lib/i18n/localize";
import { ARCHITECTURE_LAYERS, getProjectStatusLabel } from "@/lib/project-meta";
import { cn } from "@/lib/utils";

const ProjectShowcaseFrame = dynamic(() =>
  import("@/components/work/project-showcase-frame").then(
    (mod) => mod.ProjectShowcaseFrame
  )
);

function getProjectYear(project: unknown): string | null {
  if (!project || typeof project !== "object") return null;
  const fields = project as Record<string, unknown>;
  for (const key of ["year", "releaseYear", "publishedAt", "createdAt"]) {
    const value = fields[key];
    if (typeof value === "number" && value >= 1900 && value <= 2100) {
      return String(Math.trunc(value));
    }
    if (typeof value === "string") {
      const year = /\b(?:19|20)\d{2}\b/u.exec(value)?.[0];
      if (year) return year;
    }
  }
  return null;
}

function normalizeLayerName(name: string): string {
  const lower = name.trim().toLowerCase();
  if (lower.includes("interface") || lower.includes("ui")) return "interface";
  if (lower.includes("motion") || lower.includes("3d")) return "motion";
  if (lower.includes("api") || lower.includes("payment")) return "api";
  if (lower.includes("access") || lower.includes("auth") || lower.includes("rbac"))
    return "access";
  if (lower.includes("data") || lower.includes("postgres") || lower.includes("prisma"))
    return "data";
  if (lower.includes("release") || lower.includes("infra") || lower.includes("vercel"))
    return "release";
  return lower;
}

const LAYER_BN_LABELS: Record<string, string> = {
  Interface: "ইন্টারফেস",
  "Motion & 3D": "মোশন ও থ্রিডি",
  API: "এপিআই",
  Access: "অ্যাক্সেস",
  Data: "ডেটা",
  Release: "রিলিজ",
};

function LayerStrip({
  layersTouched,
  className,
}: {
  layersTouched: readonly string[];
  className?: string;
}) {
  const { locale } = useLocale();
  const touchedSet = new Set(layersTouched.map(normalizeLayerName));
  const resolved = ARCHITECTURE_LAYERS.map((layer) => ({
    label: locale === "bn" ? LAYER_BN_LABELS[layer] ?? layer : layer,
    touched: touchedSet.has(normalizeLayerName(layer)),
  }));
  const touchedLabels = resolved.filter((l) => l.touched).map((l) => l.label);

  if (touchedLabels.length === 0) return null;

  return (
    <div
      data-slot="layer-strip"
      className={cn("flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-1", className)}
    >
      <span aria-hidden="true" className="flex shrink-0 items-end gap-[3px]">
        {resolved.map((layer, index) => (
          <span
            key={layer.label}
            className={cn(
              "block w-[4px] origin-bottom rounded-xs transition-[background-color,scale,filter] duration-300 ease-trace motion-safe:group-hover/card:scale-y-110 motion-safe:group-hover/card:brightness-125",
              layer.touched
                ? "bg-primary-line"
                : "bg-[color-mix(in_srgb,var(--theme-ink)_12%,transparent)]"
            )}
            style={{ height: `${14 - index * 1.5}px` }}
          />
        ))}
      </span>
      <p className="mono-label m-0 min-w-0 text-[10px] text-muted-foreground">
        <span className="sr-only">Layers touched in this project: </span>
        {touchedLabels.join(" · ")}
      </p>
    </div>
  );
}

function ProjectCardActions({
  project,
}: {
  project: HomeProject;
}) {
  const { messages } = useLocale();

  return (
    <div className="mt-auto flex min-w-0 flex-wrap items-center justify-between gap-2.5 border-t border-line pt-4">
      <Link
        href={`/work/${project.slug}`}
        data-card-link=""
        className={cn(
          buttonVariants({ variant: "default", size: "default" }),
          "relative z-[2] gap-1.5 no-underline after:absolute after:inset-0 after:z-[1] after:content-[''] max-lg:min-h-11"
        )}
      >
        <span>{messages.workShowcase.viewCaseStudy}</span>
        <span className="sr-only">, {project.title}</span>
        <ArrowRight
          aria-hidden="true"
          className="size-3.5 transition-transform duration-300 ease-trace motion-safe:group-hover/card:translate-x-0.5"
        />
      </Link>

      <div className="relative z-[3] flex min-w-0 flex-wrap items-center gap-2">
        {project.liveUrl ? (
          <a
            href={project.liveUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
              buttonVariants({ variant: "outline", size: "default" }),
              "gap-1.5 no-underline max-lg:min-h-11"
            )}
          >
            <span>{messages.workShowcase.visitLive}</span>
            <span className="sr-only">, {project.title}</span>
            <ArrowUpRight aria-hidden="true" className="size-3.5 opacity-75" />
          </a>
        ) : null}

        {project.repoUrl ? (
          <a
            href={project.repoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
              buttonVariants({ variant: "outline", size: "default" }),
              "gap-1.5 no-underline max-lg:min-h-11"
            )}
          >
            <span>{messages.workShowcase.viewSource}</span>
            <span className="sr-only">, {project.title}</span>
            <ArrowUpRight aria-hidden="true" className="size-3.5 opacity-75" />
          </a>
        ) : null}

        {!project.liveUrl && !project.repoUrl ? (
          <MonoLabel
            tone="muted"
            className="inline-flex h-9 items-center gap-1.5 rounded-sm border border-line bg-surface-raised px-3 text-[10.5px]"
          >
            <Lock aria-hidden="true" className="size-3" />
            <span>{messages.workShowcase.privateRepo}</span>
          </MonoLabel>
        ) : null}
      </div>
    </div>
  );
}

export function WorkShowcase({
  projects,
  totalPublishedProjects = 10,
}: {
  projects: HomeProject[];
  totalPublishedProjects?: number;
}) {
  const { locale, messages } = useLocale();
  const stackRef = useStickyStackDeck<HTMLDivElement>(14);
  const featured = projects.slice(0, 5);
  const [leadProject, ...gridProjects] = featured;
  const leadYear = leadProject ? getProjectYear(leadProject) : null;
  const totalCount = Math.max(featured.length, totalPublishedProjects);

  return (
    <Section aria-labelledby="selected-work-title">
      <SectionHeading
        id="selected-work-title"
        index="02"
        eyebrow={messages.workShowcase.eyebrow}
        title={messages.workShowcase.title}
        description={messages.workShowcase.description}
        actions={
          featured.length > 0 ? (
            <Link
              href="/work"
              className={cn(buttonVariants({ variant: "outline", size: "default" }), "no-underline")}
            >
              <span>
                {locale === "bn"
                  ? `সকল ${totalCount}টি প্রজেক্ট`
                  : `All ${totalCount} Projects`}
              </span>
              <ArrowRight aria-hidden="true" className="size-3.5" />
            </Link>
          ) : null
        }
      />

      {leadProject ? (
        <div className="space-y-8 lg:space-y-10">
          <div ref={stackRef} className="relative isolate space-y-8 lg:space-y-10">
          {/* 01 / 05 Asymmetric Lead Flagship Spotlight */}
          <SpotlightCard
            as="article"
            data-slot="project-card"
            data-sticky-stack-card=""
            data-poster-host=""
            data-revealed="true"
            delegatedSpotlight
            className="group/card relative flex flex-col gap-5 rounded-sm border border-line bg-surface-solid p-3 shadow-surface transition-[box-shadow,border-color] duration-300 hover:border-primary/45 sm:p-4 lg:grid lg:grid-cols-12 lg:items-stretch lg:gap-6"
          >
            <ArchitecturalCorners />
            <ProjectShowcaseFrame
              slug={leadProject.slug}
              title={leadProject.title}
              previewVariant={leadProject.previewVariant}
              liveUrl={leadProject.liveUrl}
              visualUrl={leadProject.resolvedVisualUrl}
              techStack={leadProject.techStack}
              altText={leadProject.coverMedia?.altText}
              depth="card"
              priority
              className="aspect-[16/10] opacity-100 lg:col-span-6 lg:aspect-auto lg:h-full lg:min-h-[360px]"
            />

            <div className="flex min-w-0 flex-col gap-4 px-1 py-1 sm:px-2 lg:col-span-6 lg:py-3">
              <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
                <MonoLabel tone="accent" data-numeric="">
                  01 / 0{featured.length} ·{" "}
                  {pickLocalizedText(
                    locale,
                    leadProject.productType,
                    leadProject.productTypeBn
                  )}
                </MonoLabel>
                {leadYear ? (
                  <span className="rounded-xs border border-line bg-surface-raised px-2 py-0.5 font-mono text-[10px] text-muted-foreground">
                    {leadYear}
                  </span>
                ) : null}
                <StatusBadge data-slot="project-status" tone={leadProject.liveUrl ? "success" : "neutral"}>
                  {getProjectStatusLabel(Boolean(leadProject.liveUrl), locale === "bn")}
                </StatusBadge>
              </div>

              <div className="grid min-w-0 gap-2">
                <h3 className="m-0 text-[clamp(1.6rem,2.7vw,2.25rem)] leading-[1.08] font-[620] tracking-[-0.035em] text-foreground">
                  {pickLocalizedText(
                    locale,
                    leadProject.title,
                    leadProject.titleBn
                  )}
                </h3>
                <p className="font-mono text-[11.5px] text-primary-text">
                  {pickLocalizedText(
                    locale,
                    leadProject.role,
                    leadProject.roleBn
                  )}
                </p>
                <p className="mt-1 text-[14.5px] leading-[1.6] text-ink-soft max-lg:line-clamp-2 lg:line-clamp-none">
                  {pickLocalizedText(
                    locale,
                    leadProject.tagline || leadProject.overview,
                    leadProject.taglineBn || leadProject.overviewBn
                  )}
                </p>
              </div>

              <LayerStrip layersTouched={leadProject.layersTouched} />
              <TagList
                items={leadProject.techStack}
                max={6}
                className="max-lg:flex-nowrap max-lg:overflow-x-auto max-lg:no-scrollbar max-lg:[&>*]:shrink-0"
              />
              <ProjectCardActions project={leadProject} />
            </div>
          </SpotlightCard>

          {/* 02 / 05 – 05 / 05 Full-Width Editorial Cards */}
          {gridProjects.length > 0 ? (
            <div className="min-w-0 space-y-8 lg:space-y-10" data-reveal-stagger="">
              {gridProjects.map((project, idx) => {
                const displayIndex = String(idx + 2).padStart(2, "0");
                const displayYear = getProjectYear(project);
                return (
                  <SpotlightCard
                    key={project.slug}
                    as="article"
                    data-slot="project-card"
                    data-sticky-stack-card=""
                    data-poster-host=""
                    data-revealed="true"
                    delegatedSpotlight
                    className="group/card relative grid min-w-0 grid-cols-1 gap-5 rounded-sm border border-line bg-surface-solid p-3 shadow-raised transition-[box-shadow,border-color] duration-300 hover:border-primary/45 sm:p-4 lg:grid-cols-12 lg:items-stretch lg:gap-6"
                  >
                    <ArchitecturalCorners />
                    <ProjectShowcaseFrame
                      slug={project.slug}
                      title={project.title}
                      previewVariant={project.previewVariant}
                      liveUrl={project.liveUrl}
                      visualUrl={project.resolvedVisualUrl}
                      techStack={project.techStack}
                      altText={project.coverMedia?.altText}
                      depth="card"
                      priority={idx === 0}
                      className="aspect-[16/10] opacity-100 lg:col-span-6 lg:aspect-auto lg:h-full lg:min-h-[360px]"
                    />

                    <div className="flex min-w-0 flex-col gap-3 px-1 lg:col-span-6 lg:py-3">
                      <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
                        <MonoLabel tone="accent" data-numeric="">
                          {displayIndex} / 0{featured.length} ·{" "}
                          {pickLocalizedText(
                            locale,
                            project.productType,
                            project.productTypeBn
                          )}
                        </MonoLabel>
                        {displayYear ? (
                          <span className="rounded-xs border border-line bg-surface-raised px-2 py-0.5 font-mono text-[10px] text-muted-foreground">
                            {displayYear}
                          </span>
                        ) : null}
                        <StatusBadge data-slot="project-status" tone={project.liveUrl ? "success" : "neutral"}>
                          {getProjectStatusLabel(Boolean(project.liveUrl), locale === "bn")}
                        </StatusBadge>
                      </div>

                      <div>
                        <h3 className="m-0 text-[1.35rem] leading-[1.15] font-[620] tracking-[-0.03em] text-foreground">
                          {pickLocalizedText(
                            locale,
                            project.title,
                            project.titleBn
                          )}
                        </h3>
                        <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">
                          {pickLocalizedText(
                            locale,
                            project.role,
                            project.roleBn
                          )}
                        </p>
                        <p className="mt-2 text-[13.5px] leading-[1.58] text-ink-soft max-lg:line-clamp-2 lg:line-clamp-none">
                          {pickLocalizedText(
                            locale,
                            project.tagline || project.overview,
                            project.taglineBn || project.overviewBn
                          )}
                        </p>
                      </div>

                      <LayerStrip layersTouched={project.layersTouched} />
                      <TagList
                        items={project.techStack}
                        max={5}
                        className="max-lg:flex-nowrap max-lg:overflow-x-auto max-lg:no-scrollbar max-lg:[&>*]:shrink-0"
                      />
                      <ProjectCardActions project={project} />
                    </div>
                  </SpotlightCard>
                );
              })}
            </div>
          ) : null}
          </div>

          {/* Archive Ledger Handoff Bar */}
          <div className="relative z-20 mt-10 bg-background">
            <div
              data-interactive-surface=""
              className="flex flex-wrap items-center justify-between gap-4 rounded-sm border border-line bg-surface-solid px-4 py-4 shadow-raised transition-[box-shadow,border-color] duration-300 hover:border-primary/45 sm:px-6"
            >
              <div className="min-w-0 space-y-0.5">
                <MonoLabel tone="accent">{messages.workShowcase.archiveHandoffTitle}</MonoLabel>
                <p className="m-0 text-[14.5px] font-medium text-foreground">
                  {messages.workShowcase.archiveHandoffSubtitle}
                </p>
              </div>
              <Link
                href="/work"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "gap-2 no-underline max-sm:w-full"
                )}
              >
                <span>{messages.workShowcase.archiveHandoffTitle}</span>
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      ) : (
        <EmptyState
          level={3}
          title="Flagship builds are being updated."
          description="Featured projects will appear once published in the Control Plane."
        />
      )}
    </Section>
  );
}
