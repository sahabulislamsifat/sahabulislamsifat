"use client";

import * as React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  RollingNumber,
  SpotlightCard,
  usePrefersReducedMotion,
} from "@/components/motion/home-motion";
import { useLocale } from "@/components/providers/locale-provider";
import { useStickyStackDeck } from "@/components/home/use-sticky-stack";
import { buttonVariants } from "@/components/ui/button";
import {
  MonoLabel,
  StatusBadge,
  TagList,
} from "@/components/ui/portfolio-primitives";
import {
  ProjectActionRow,
  ProjectVisualFrame,
} from "@/components/work/project-media-and-links";
import type { GitHubRepoStats } from "@/lib/github";
import { pickLocalizedText } from "@/lib/i18n/localize";
import {
  ARCHITECTURE_LAYERS,
  getProjectStatusLabel,
  type ProjectCategory,
} from "@/lib/project-meta";
import type { PublicProject } from "@/lib/public-pages-data";
import { cn } from "@/lib/utils";

type CategoryFilter = "ALL" | "FLAGSHIP" | ProjectCategory | "ARCHIVE";

const CATEGORY_VALUES: ReadonlyArray<CategoryFilter> = [
  "ALL",
  "FLAGSHIP",
  "FULL_STACK",
  "INTERACTIVE_3D",
  "AGENCY",
  "ARCHIVE",
];

const LAYER_LABELS_BN: Record<(typeof ARCHITECTURE_LAYERS)[number], string> = {
  Interface: "ইন্টারফেস",
  "Motion & 3D": "মোশন ও 3D",
  API: "এপিআই",
  Access: "অ্যাক্সেস",
  Data: "ডেটা",
  Release: "রিলিজ",
};

function getLayerDisplayLabel(layer: string, isBn: boolean): string {
  if (!isBn) return layer;
  return (
    LAYER_LABELS_BN[layer as (typeof ARCHITECTURE_LAYERS)[number]] ?? layer
  );
}

function getProjectYear(project: PublicProject): string | null {
  const fields = project as unknown as Record<string, unknown>;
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

export function WorkIndexClient({
  projects,
  repoStatsBySlug = {},
}: {
  projects: PublicProject[];
  repoStatsBySlug?: Record<string, GitHubRepoStats>;
}) {
  const { locale, messages } = useLocale();
  const stackRef = useStickyStackDeck<HTMLDivElement>(12);
  const reduceMotion = usePrefersReducedMotion();
  const isBn = locale === "bn";
  const [selectedCategory, setSelectedCategory] =
    React.useState<CategoryFilter>("ALL");
  const [selectedLayer, setSelectedLayer] = React.useState<string | null>(null);
  const [selectedProductType, setSelectedProductType] = React.useState<string | null>(
    null
  );

  const productTypes = React.useMemo(() => {
    const map = new Map<string, string | null>();
    for (const p of projects) {
      const en = p.productType?.trim();
      if (en && !map.has(en)) {
        map.set(en, p.productTypeBn ?? null);
      }
    }
    return Array.from(map.entries()).map(([en, bn]) => ({ en, bn }));
  }, [projects]);

  const categoryLabel = (value: CategoryFilter): string => {
    switch (value) {
      case "ALL":
        return messages.workPage.filterAll;
      case "FLAGSHIP":
        return messages.workPage.filterFlagship;
      case "FULL_STACK":
        return messages.workPage.filterFullStack;
      case "INTERACTIVE_3D":
        return messages.workPage.filter3d;
      case "AGENCY":
        return messages.workPage.filterAgency;
      case "ARCHIVE":
        return messages.workPage.filterArchive;
    }
  };

  const filteredProjects = React.useMemo(() => {
    return projects.filter((project) => {
      const matchesCategory =
        selectedCategory === "ALL"
          ? true
          : selectedCategory === "FLAGSHIP"
            ? project.featured
            : selectedCategory === "ARCHIVE"
              ? !project.featured
              : project.category === selectedCategory;
      const matchesLayer =
        selectedLayer === null ||
        project.layersTouched.some(
          (layer) => layer.toLowerCase() === selectedLayer.toLowerCase()
        );
      const matchesProductType =
        selectedProductType === null ||
        project.productType.toLowerCase() === selectedProductType.toLowerCase();
      return matchesCategory && matchesLayer && matchesProductType;
    });
  }, [projects, selectedCategory, selectedLayer, selectedProductType]);

  return (
    <div className="space-y-8">
      {/* Frosted Segmented Controls & Layer Strip */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label={
              isBn
                ? "ক্যাটাগরি অনুযায়ী প্রজেক্ট ফিল্টার"
                : "Filter projects by category"
            }
            className="flex min-w-0 max-w-full flex-nowrap items-center gap-1 overflow-x-auto no-scrollbar rounded-sm border border-line bg-surface-translucent p-1 shadow-raised backdrop-blur-xl"
          >
            {CATEGORY_VALUES.map((value) => {
              const active = selectedCategory === value;
              return (
                <button
                  key={value}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(value)}
                  className={cn(
                    "relative inline-flex h-11 shrink-0 cursor-pointer items-center whitespace-nowrap rounded-xs px-3 font-mono text-[10.5px] uppercase tracking-[0.1em] transition-colors",
                    active
                      ? "text-background"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {active ? (
                    <motion.span
                      layoutId="work-category-pill"
                      aria-hidden="true"
                      transition={{
                        type: "spring",
                        stiffness: 420,
                        damping: 32,
                      }}
                      className="absolute inset-0 rounded-xs bg-foreground shadow-sm"
                    />
                  ) : null}
                  <span className="relative z-10">{categoryLabel(value)}</span>
                </button>
              );
            })}
          </div>

          <div className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
            <RollingNumber value={filteredProjects.length} pad={2} />
            <span>
              / {String(projects.length).padStart(2, "0")}{" "}
              {filteredProjects.length === 1
                ? messages.workPage.buildsSingular
                : messages.workPage.buildsPlural}
            </span>
          </div>
        </div>

        {/* Architecture Layer & Product Type Chips */}
        <div className="flex flex-col gap-2">
          <div className="flex min-w-0 flex-nowrap items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
            <MonoLabel tone="muted" className="mr-1 shrink-0">
              {messages.workPage.layerLabel}
            </MonoLabel>
            {ARCHITECTURE_LAYERS.map((layer) => {
              const active = selectedLayer === layer;
              return (
                <button
                  key={layer}
                  type="button"
                  aria-pressed={active}
                  onClick={() =>
                    setSelectedLayer((current) =>
                      current === layer ? null : layer
                    )
                  }
                  className={cn(
                    "inline-flex h-11 shrink-0 cursor-pointer items-center whitespace-nowrap rounded-xs border px-2.5 font-mono text-[10.5px] transition-colors duration-150",
                    active
                      ? "border-primary-text/45 bg-accent-soft text-primary-text"
                      : "border-line bg-surface-raised text-ink-soft hover:border-line-strong hover:text-foreground"
                  )}
                >
                  {getLayerDisplayLabel(layer, isBn)}
                </button>
              );
            })}

            {selectedLayer || selectedCategory !== "ALL" || selectedProductType ? (
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory("ALL");
                  setSelectedLayer(null);
                  setSelectedProductType(null);
                }}
                className="ml-1 inline-flex h-11 shrink-0 cursor-pointer items-center whitespace-nowrap font-mono text-[11px] text-primary-text underline underline-offset-4 hover:text-foreground"
              >
                {messages.workPage.clearFilters}
              </button>
            ) : null}
          </div>

          {productTypes.length > 1 ? (
            <div className="flex min-w-0 flex-nowrap items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
              <MonoLabel tone="muted" className="mr-1 shrink-0">
                {messages.workPage.productLabel}
              </MonoLabel>
              {productTypes.map(({ en, bn }) => {
                const active = selectedProductType === en;
                return (
                  <button
                    key={en}
                    type="button"
                    aria-pressed={active}
                    onClick={() =>
                      setSelectedProductType((current) =>
                        current === en ? null : en
                      )
                    }
                    className={cn(
                      "inline-flex h-11 shrink-0 cursor-pointer items-center whitespace-nowrap rounded-xs border px-2 font-mono text-[10px] transition-colors duration-150",
                      active
                        ? "border-primary-text/45 bg-accent-soft text-primary-text"
                        : "border-line bg-surface-raised/70 text-muted-foreground hover:border-line-strong hover:text-foreground"
                    )}
                  >
                    {pickLocalizedText(locale, en, bn)}
                  </button>
                );
              })}
            </div>
          ) : null}
        </div>
      </div>

      {/* Filtered Project Showcase */}
      {filteredProjects.length === 0 ? (
        <SpotlightCard className="p-10 text-center">
          <p className="text-[15px] text-ink-soft">
            {isBn
              ? "নির্বাচিত ফিল্টারগুলোতে কোনো প্রজেক্ট পাওয়া যায়নি।"
              : "No shipped projects match both filters together."}
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory("ALL");
              setSelectedLayer(null);
              setSelectedProductType(null);
            }}
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "mt-5"
            )}
          >
            {messages.workPage.clearFilters}
          </button>
        </SpotlightCard>
      ) : (
        <div ref={stackRef} className="relative isolate space-y-6" data-reveal-stagger="">
          {filteredProjects.map((project, index) => {
            const title = pickLocalizedText(locale, project.title, project.titleBn);
            const role = pickLocalizedText(locale, project.role, project.roleBn);
            const overview = pickLocalizedText(
              locale,
              project.overview,
              project.overviewBn
            );
            const productType = pickLocalizedText(
              locale,
              project.productType,
              project.productTypeBn
            );
            const statusLabel = getProjectStatusLabel(
              Boolean(project.liveUrl),
              locale === "bn"
            );
            const repoStats = project.repoUrl
              ? repoStatsBySlug[project.slug]
              : undefined;
            const projectYear = getProjectYear(project);

            return (
              <motion.div
                key={project.slug}
                layout
                transition={{ layout: reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 360, damping: 32 } }}
              >
                <SpotlightCard
                  as="article"
                  data-sticky-stack-card=""
                  data-revealed="true"
                  delegatedSpotlight
                  className="group relative grid grid-cols-1 gap-6 rounded-sm border border-line bg-surface-solid p-5 shadow-raised transition-[box-shadow,border-color] duration-300 hover:border-primary/45 sm:p-7 lg:grid-cols-12 lg:items-center lg:gap-8"
                >
                <div className="relative aspect-[16/10] min-w-0 overflow-hidden rounded-xs opacity-100 lg:col-span-5 lg:aspect-auto">
                  <ProjectVisualFrame project={project} priority={index < 2} />
                </div>

                <div className="flex min-w-0 flex-col justify-between lg:col-span-7">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <MonoLabel tone="accent" data-numeric="">
                        {String(index + 1).padStart(2, "0")} ·{" "}
                        {messages.workPage.categoryLabels[project.category]}
                      </MonoLabel>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="rounded-xs border border-line bg-surface-solid px-2 py-0.5 font-mono text-[9.5px] text-ink-soft">
                          {productType}
                        </span>
                        {projectYear ? (
                          <span className="rounded-xs border border-line bg-surface-raised px-2 py-0.5 font-mono text-[10px] text-muted-foreground">
                            {projectYear}
                          </span>
                        ) : null}
                        <StatusBadge
                          data-slot="project-status"
                          tone={project.liveUrl ? "success" : "neutral"}
                        >
                          {statusLabel}
                        </StatusBadge>
                      </div>
                    </div>

                    <h2 className="mt-3 text-title tracking-[-0.025em] text-foreground transition-colors group-hover:text-primary-text">
                      <Link
                        href={`/work/${project.slug}`}
                        className="focus:outline-none"
                      >
                        {title}
                      </Link>
                    </h2>

                    <p className="mt-1 font-mono text-[12px] text-muted-foreground">
                      {role}
                    </p>

                    <p className="mt-3 max-w-[62ch] text-[15px] leading-[1.66] text-ink-soft max-md:line-clamp-2 md:line-clamp-none">
                      {overview}
                    </p>

                    {project.layersTouched.length > 0 ? (
                      <div className="mt-4 flex flex-wrap items-center gap-1.5">
                        <span className="mr-1 font-mono text-[10.5px] uppercase tracking-[0.11em] text-muted-foreground">
                          {messages.workPage.layerLabel}
                        </span>
                        {project.layersTouched.map((layer) => (
                          <span
                            key={layer}
                            className="rounded-xs border border-primary-text/25 bg-accent-soft px-2 py-0.5 font-mono text-[10.5px] text-primary-text"
                          >
                            {getLayerDisplayLabel(layer, isBn)}
                          </span>
                        ))}
                      </div>
                    ) : null}

                    <TagList
                      items={project.techStack}
                      className="mt-3 max-md:flex-nowrap max-md:overflow-x-auto max-md:no-scrollbar max-md:[&>*]:shrink-0"
                    />

                    {repoStats ? (
                      <p className="mt-2.5 mb-0 font-mono text-[11px] text-primary-text tabular-nums">
                        GitHub · {repoStats.stars} {messages.github.starsSuffix}
                        {repoStats.language ? ` · ${repoStats.language}` : ""}
                      </p>
                    ) : null}
                  </div>

                  <div className="max-md:[&_a]:min-h-11 max-md:[&_button]:min-h-11">
                    <ProjectActionRow project={project} />
                  </div>
                </div>
                </SpotlightCard>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
