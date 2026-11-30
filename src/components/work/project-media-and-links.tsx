import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Lock } from "lucide-react";
import { SchematicPreview } from "@/components/home/schematic-preview";
import type { PublicProject } from "@/lib/public-pages-data";
import { cn } from "@/lib/utils";

export function ProjectVisualFrame({
  project,
  priority = false,
  className,
}: {
  project: PublicProject;
  priority?: boolean;
  className?: string;
}) {
  if (project.coverMedia?.url) {
    return (
      <div
        className={cn(
          "relative aspect-[16/10] w-full overflow-hidden rounded-sm border border-border-subtle bg-subtle",
          className
        )}
      >
        <Image
          src={project.coverMedia.url}
          alt={project.coverMedia.altText || `${project.title} preview`}
          fill
          priority={priority}
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 60vw, 720px"
          className="object-cover"
        />
      </div>
    );
  }

  return <SchematicPreview variant={project.previewVariant} className={className} />;
}

export function ProjectActionRow({
  project,
  showCaseStudyLink = true,
}: {
  project: PublicProject;
  showCaseStudyLink?: boolean;
}) {
  return (
    <div className="mt-5 flex flex-wrap items-center gap-2.5 border-t border-border-subtle pt-4 text-xs">
      {showCaseStudyLink && (
        <Link
          href={`/work/${project.slug}`}
          className="inline-flex items-center gap-1.5 rounded-sm border border-border-strong bg-subtle px-3 py-1.5 font-medium text-text-primary transition-colors hover:border-accent hover:bg-surface-hover"
        >
          <span>Case study</span>
          <ArrowRight className="size-3.5 text-accent" />
        </Link>
      )}

      {project.liveUrl && (
        <a
          href={project.liveUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-sm border border-border-subtle bg-surface px-3 py-1.5 font-medium text-text-secondary transition-colors hover:border-border-strong hover:bg-surface-hover hover:text-text-primary"
        >
          <span>Live Site</span>
          <ArrowUpRight className="size-3.5 text-accent" />
        </a>
      )}

      {project.repoUrl && (
        <a
          href={project.repoUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-sm border border-border-subtle bg-surface px-3 py-1.5 font-medium text-text-secondary transition-colors hover:border-border-strong hover:bg-surface-hover hover:text-text-primary"
        >
          <span>GitHub Repo</span>
          <ArrowUpRight className="size-3.5" />
        </a>
      )}

      {project.liveUrl && !project.repoUrl && (
        <span className="inline-flex items-center gap-1 font-mono text-[11px] text-text-muted">
          <Lock className="size-3" />
          <span>Private Repository</span>
        </span>
      )}

      {!project.liveUrl && !project.repoUrl && (
        <span className="inline-flex items-center gap-1 font-mono text-[11px] text-text-muted">
          <Lock className="size-3" />
          <span>Architecture Case Study · Private Repository</span>
        </span>
      )}
    </div>
  );
}
