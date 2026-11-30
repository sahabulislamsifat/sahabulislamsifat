"use client";

import * as React from "react";
import Link from "next/link";
import {
  ProjectActionRow,
  ProjectVisualFrame,
} from "@/components/work/project-media-and-links";
import { Badge } from "@/components/ui/badge";
import {
  ARCHITECTURE_LAYERS,
  PROJECT_CATEGORY_LABEL,
  type ProjectCategory,
} from "@/lib/project-meta";
import type { PublicProject } from "@/lib/public-pages-data";
import { cn } from "@/lib/utils";

type CategoryFilter = "ALL" | ProjectCategory;

interface WorkIndexClientProps {
  projects: PublicProject[];
}

export function WorkIndexClient({ projects }: WorkIndexClientProps) {
  const [selectedCategory, setSelectedCategory] =
    React.useState<CategoryFilter>("ALL");
  const [selectedLayer, setSelectedLayer] = React.useState<string | null>(null);

  const categoryTabs: Array<{
    value: CategoryFilter;
    label: string;
    count: number;
  }> = [
    { value: "ALL", label: "All work", count: projects.length },
    ...(Object.keys(PROJECT_CATEGORY_LABEL) as ProjectCategory[])
      .map((cat) => ({
        value: cat,
        label: PROJECT_CATEGORY_LABEL[cat],
        count: projects.filter((p) => p.category === cat).length,
      }))
      .filter((tab) => tab.count > 0),
  ];

  const activeLayers = ARCHITECTURE_LAYERS.filter((layer) =>
    projects.some((project) =>
      project.layersTouched.some(
        (touched) => touched.toLowerCase() === layer.toLowerCase()
      )
    )
  );

  const filteredProjects = React.useMemo(() => {
    return projects.filter((project) => {
      const matchesCategory =
        selectedCategory === "ALL" || project.category === selectedCategory;
      const matchesLayer =
        selectedLayer === null ||
        project.layersTouched.some(
          (touched) => touched.toLowerCase() === selectedLayer.toLowerCase()
        );
      return matchesCategory && matchesLayer;
    });
  }, [projects, selectedCategory, selectedLayer]);

  return (
    <div className="space-y-8">
      {/* Filter Controls Bar */}
      <div className="space-y-4 rounded-sm border border-border-subtle bg-surface p-4 shadow-card sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {/* Active Category Filter Tabs */}
          <div
            role="group"
            aria-label="Filter projects by category"
            className="flex flex-wrap items-center gap-1.5"
          >
            {categoryTabs.map((tab) => {
              const isActive = selectedCategory === tab.value;
              return (
                <button
                  key={tab.value}
                  type="button"
                  onClick={() => setSelectedCategory(tab.value)}
                  aria-pressed={isActive}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-sm border px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
                    isActive
                      ? "border-accent bg-accent-soft text-text-primary"
                      : "border-border-subtle bg-subtle text-text-secondary hover:border-border-strong hover:text-text-primary"
                  )}
                >
                  <span>{tab.label}</span>
                  <span className="font-mono text-[10px] text-text-muted tabular-nums">
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="font-mono text-[11px] text-text-muted tabular-nums">
            Showing {filteredProjects.length} of {projects.length} builds
          </div>
        </div>

        {/* Architectural Layer Filter Chips */}
        <div className="flex flex-wrap items-center gap-1.5 border-t border-border-subtle pt-3.5">
          <span className="mr-1 font-mono text-[10px] tracking-[0.12em] text-text-muted uppercase">
            Layer:
          </span>
          <button
            type="button"
            onClick={() => setSelectedLayer(null)}
            aria-pressed={selectedLayer === null}
            className={cn(
              "rounded-sm border px-2.5 py-1 font-mono text-[11px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
              selectedLayer === null
                ? "border-border-strong bg-surface-hover text-text-primary"
                : "border-border-subtle bg-subtle text-text-muted hover:text-text-primary"
            )}
          >
            All layers
          </button>

          {activeLayers.map((layer) => {
            const isActive = selectedLayer === layer;
            return (
              <button
                key={layer}
                type="button"
                onClick={() => setSelectedLayer(isActive ? null : layer)}
                aria-pressed={isActive}
                className={cn(
                  "rounded-sm border px-2.5 py-1 font-mono text-[11px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
                  isActive
                    ? "border-accent bg-accent-soft text-text-primary"
                    : "border-border-subtle bg-subtle text-text-secondary hover:border-border-strong hover:text-text-primary"
                )}
              >
                {layer}
              </button>
            );
          })}
        </div>
      </div>

      {/* Filtered Project Showcase List */}
      {filteredProjects.length === 0 ? (
        <div className="rounded-sm border border-border-subtle bg-surface p-8 text-center shadow-card">
          <p className="text-sm text-text-secondary">
            No shipped projects match both filters together.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory("ALL");
              setSelectedLayer(null);
            }}
            className="mt-4 inline-flex items-center rounded-sm border border-border-strong bg-subtle px-3 py-1.5 font-mono text-xs text-text-primary transition-colors hover:border-accent hover:bg-surface-hover"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredProjects.map((project, index) => (
            <article
              key={project.slug}
              className="grid grid-cols-1 gap-6 rounded-sm border border-border-subtle bg-surface p-5 shadow-card transition-colors hover:border-border-strong sm:p-6 lg:grid-cols-12 lg:items-center"
            >
              <div className="lg:col-span-5">
                <Link
                  href={`/work/${project.slug}`}
                  aria-label={`Open ${project.title} case study`}
                  className="block rounded-sm transition-opacity hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  <ProjectVisualFrame project={project} priority={index === 0} />
                </Link>
              </div>

              <div className="flex flex-col justify-between lg:col-span-7">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-[11px] tracking-[0.12em] text-text-muted uppercase tabular-nums">
                      0{index + 1} · {PROJECT_CATEGORY_LABEL[project.category]}
                    </span>
                    <Badge variant="outline" className="font-mono text-[10px]">
                      {project.statusLabel}
                    </Badge>
                  </div>

                  <h2 className="mt-3 text-2xl font-semibold tracking-tight text-text-primary">
                    <Link
                      href={`/work/${project.slug}`}
                      className="transition-colors hover:text-accent"
                    >
                      {project.title}
                    </Link>
                  </h2>

                  <p className="mt-1 font-mono text-xs text-text-muted">
                    {project.role}
                  </p>

                  <p className="mt-3 max-w-[62ch] text-sm leading-relaxed text-text-secondary">
                    {project.overview}
                  </p>

                  {/* Layers Touched */}
                  <div className="mt-4 flex flex-wrap items-center gap-1.5">
                    <span className="mr-1 font-mono text-[10px] text-text-muted uppercase">
                      Layers:
                    </span>
                    {project.layersTouched.map((layer) => (
                      <span
                        key={layer}
                        className="rounded-sm border border-accent/35 bg-accent-soft px-2 py-0.5 font-mono text-[10px] text-accent"
                      >
                        {layer}
                      </span>
                    ))}
                  </div>

                  {/* Stack Tags */}
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {project.techStack.map((tech) => (
                      <Badge
                        key={tech}
                        variant="secondary"
                        className="rounded-sm font-mono text-[10px]"
                      >
                        {tech}
                      </Badge>
                    ))}
                  </div>
                </div>

                <ProjectActionRow project={project} />
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
