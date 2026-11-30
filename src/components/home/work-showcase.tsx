import Link from "next/link";
import { ArrowRight, ArrowUpRight, Lock } from "lucide-react";
import { SchematicPreview } from "@/components/home/schematic-preview";
import { Badge } from "@/components/ui/badge";
import type { HomeProject } from "@/lib/home-data";
import { PROJECT_CATEGORY_LABEL } from "@/lib/project-meta";
import { cn } from "@/lib/utils";

interface WorkShowcaseProps {
  projects: HomeProject[];
}

function ProjectCardLinks({ project }: { project: HomeProject }) {
  return (
    <div className="mt-5 flex flex-wrap items-center gap-2.5 border-t border-border-subtle pt-4 text-xs">
      <Link
        href={`/work/${project.slug}`}
        className="inline-flex items-center gap-1.5 rounded-sm border border-border-strong bg-subtle px-2.5 py-1.5 font-medium text-text-primary transition-colors hover:border-accent hover:bg-surface-hover"
      >
        <span>Case study</span>
        <ArrowRight className="size-3.5 text-accent" />
      </Link>

      {project.liveUrl && (
        <a
          href={project.liveUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 rounded-sm px-2 py-1.5 text-text-secondary transition-colors hover:bg-surface-hover hover:text-text-primary"
        >
          <span>Live</span>
          <ArrowUpRight className="size-3.5" />
        </a>
      )}

      {project.repoUrl && (
        <a
          href={project.repoUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 rounded-sm px-2 py-1.5 text-text-secondary transition-colors hover:bg-surface-hover hover:text-text-primary"
        >
          <span>GitHub</span>
          <ArrowUpRight className="size-3.5" />
        </a>
      )}

      {!project.liveUrl && !project.repoUrl && (
        <span className="inline-flex items-center gap-1 font-mono text-[11px] text-text-muted">
          <Lock className="size-3" />
          <span>Private Architecture</span>
        </span>
      )}
    </div>
  );
}

export function WorkShowcase({ projects }: WorkShowcaseProps) {
  const flagshipPair = projects.slice(0, 2);
  const secondaryGrid = projects.slice(2);

  return (
    <section
      aria-labelledby="work-heading"
      className="border-t border-border-subtle py-20 lg:py-28"
    >
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <p className="font-mono text-[11px] tracking-[0.14em] text-text-muted uppercase">
            02 · WORK
          </p>
          <h2
            id="work-heading"
            className="text-[clamp(2rem,3.6vw,3.25rem)] leading-[1.08] font-bold tracking-[-0.035em] text-text-primary"
          >
            Work I&apos;ve shipped.
          </h2>
        </div>

        <Link
          href="/work"
          className="inline-flex items-center gap-1.5 rounded-sm border border-border-subtle bg-surface px-3 py-1.5 text-xs font-medium text-text-primary transition-colors hover:border-border-strong hover:bg-surface-hover"
        >
          <span>All work</span>
          <ArrowRight className="size-3.5 text-accent" />
        </Link>
      </div>

      {/* Alternating Flagship Showcase Cards (Fly With Safety + Anticyber) */}
      <div className="space-y-4">
        {flagshipPair.map((project, index) => {
          const reverseOnDesktop = index % 2 === 1;

          return (
            <article
              key={project.slug}
              className="grid grid-cols-1 gap-6 rounded-sm border border-border-subtle bg-surface p-5 shadow-card transition-colors hover:border-border-strong sm:p-6 lg:grid-cols-12 lg:items-center"
            >
              <div
                className={cn(
                  "lg:col-span-6",
                  reverseOnDesktop && "lg:order-2"
                )}
              >
                <SchematicPreview variant={project.previewVariant} />
              </div>

              <div
                className={cn(
                  "flex flex-col justify-between lg:col-span-6",
                  reverseOnDesktop && "lg:order-1"
                )}
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-[11px] tracking-[0.12em] text-text-muted uppercase tabular-nums">
                      0{index + 1} · {PROJECT_CATEGORY_LABEL[project.category]}
                    </span>
                    <Badge variant="outline" className="font-mono text-[10px]">
                      {project.statusLabel}
                    </Badge>
                  </div>

                  <h3 className="mt-3 text-2xl font-semibold tracking-tight text-text-primary">
                    <Link
                      href={`/work/${project.slug}`}
                      className="inline-flex min-h-6 items-center transition-colors hover:text-accent"
                    >
                      {project.title}
                    </Link>
                  </h3>

                  <p className="mt-1 font-mono text-xs text-text-muted">
                    {project.role}
                  </p>

                  <p className="mt-3 max-w-[62ch] text-sm leading-relaxed text-text-secondary">
                    {project.tagline}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {project.techStack.slice(0, 6).map((tech) => (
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

                <ProjectCardLinks project={project} />
              </div>
            </article>
          );
        })}
      </div>

      {/* Balanced Grid for DeSitudio Agency, SoloBids, and Real-Estate Bidding SaaS */}
      <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
        {secondaryGrid.map((project, index) => (
          <article
            key={project.slug}
            className="flex flex-col justify-between rounded-sm border border-border-subtle bg-surface p-5 shadow-card transition-colors hover:border-border-strong"
          >
            <div>
              <SchematicPreview variant={project.previewVariant} />

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-[10px] tracking-[0.12em] text-text-muted uppercase tabular-nums">
                  0{index + 3} · {PROJECT_CATEGORY_LABEL[project.category]}
                </span>
                <Badge variant="outline" className="font-mono text-[10px]">
                  {project.statusLabel}
                </Badge>
              </div>

              <h3 className="mt-2.5 text-lg font-semibold tracking-tight text-text-primary">
                <Link
                  href={`/work/${project.slug}`}
                  className="inline-flex min-h-6 items-center transition-colors hover:text-accent"
                >
                  {project.title}
                </Link>
              </h3>

              <p className="mt-1 font-mono text-[11px] text-text-muted">
                {project.role}
              </p>

              <p className="mt-2.5 text-xs leading-relaxed text-text-secondary">
                {project.tagline}
              </p>

              <div className="mt-3.5 flex flex-wrap gap-1">
                {project.techStack.slice(0, 4).map((tech) => (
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

            <ProjectCardLinks project={project} />
          </article>
        ))}
      </div>
    </section>
  );
}
