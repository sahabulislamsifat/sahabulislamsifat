"use client";

import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { useLocale } from "@/components/providers/locale-provider";
import { ProjectShowcaseFrame } from "@/components/work/project-showcase-frame";
import { buttonVariants } from "@/components/ui/button";
import { pickLocalizedText } from "@/lib/i18n/localize";
import type { PublicProject } from "@/lib/public-pages-data";
import { cn } from "@/lib/utils";

export function ProjectVisualFrame({
  project,
  priority = false,
  depth = "card",
  className,
}: {
  project: PublicProject;
  priority?: boolean;
  depth?: "card" | "hero";
  className?: string;
}) {
  const { locale } = useLocale();
  const title = pickLocalizedText(locale, project.title, project.titleBn);

  return (
    <ProjectShowcaseFrame
      slug={project.slug}
      title={title}
      previewVariant={project.previewVariant}
      liveUrl={project.liveUrl}
      visualUrl={project.resolvedVisualUrl}
      techStack={project.techStack}
      altText={project.coverMedia?.altText}
      priority={priority}
      depth={depth}
      className={className}
    />
  );
}

export function ProjectActionRow({
  project,
  className,
}: {
  project: PublicProject;
  className?: string;
}) {
  const { locale } = useLocale();
  const isBn = locale === "bn";

  return (
    <div
      className={cn(
        "relative z-10 mt-6 flex flex-wrap items-center gap-2.5 border-t border-line pt-4",
        className
      )}
    >
      <Link
        href={`/work/${project.slug}`}
        className={cn(buttonVariants({ variant: "outline", size: "sm" }), "max-lg:min-h-11")}
      >
        <span>{isBn ? "কেস স্টাডি" : "Case study"}</span>
        <ArrowRight className="size-3.5" aria-hidden="true" />
      </Link>

      {project.liveUrl ? (
        <a
          href={project.liveUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "max-lg:min-h-11")}
        >
          <span>{isBn ? "সাইট দেখুন" : "Visit site"}</span>
          <ArrowUpRight className="size-3.5" aria-hidden="true" />
        </a>
      ) : null}

      {project.repoUrl ? (
        <a
          href={project.repoUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "max-lg:min-h-11")}
        >
          <span>{isBn ? "সোর্স" : "Source"}</span>
          <ArrowUpRight className="size-3.5" aria-hidden="true" />
        </a>
      ) : null}

    </div>
  );
}
