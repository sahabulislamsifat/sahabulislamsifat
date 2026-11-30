"use client";

import * as React from "react";
import type { PublicStoryChapter } from "@/lib/public-pages-data";
import { cn } from "@/lib/utils";

interface StoryChapterNavProps {
  chapters: Array<
    Pick<PublicStoryChapter, "chapterNumber" | "eyebrow" | "title">
  >;
}

export function StoryChapterNav({ chapters }: StoryChapterNavProps) {
  const [activeNumber, setActiveNumber] = React.useState(
    chapters[0]?.chapterNumber ?? 1
  );

  React.useEffect(() => {
    const sections = chapters
      .map((chapter) =>
        document.getElementById(`chapter-${chapter.chapterNumber}`)
      )
      .filter((el): el is HTMLElement => el !== null);

    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (a, b) =>
              a.boundingClientRect.top - b.boundingClientRect.top
          );

        if (visible.length > 0) {
          const rawNum = visible[0].target.getAttribute("data-story-chapter");
          const parsed = rawNum ? Number.parseInt(rawNum, 10) : NaN;
          if (!Number.isNaN(parsed)) {
            setActiveNumber(parsed);
          }
        }
      },
      {
        rootMargin: "-22% 0px -58% 0px",
        threshold: [0.05, 0.25, 0.6],
      }
    );

    for (const section of sections) {
      observer.observe(section);
    }

    return () => observer.disconnect();
  }, [chapters]);

  const activeIndex = Math.max(
    0,
    chapters.findIndex((c) => c.chapterNumber === activeNumber)
  );
  const progressRatio =
    chapters.length > 0 ? (activeIndex + 1) / chapters.length : 1;

  function handleSelectChapter(chapterNumber: number) {
    setActiveNumber(chapterNumber);
    const target = document.getElementById(`chapter-${chapterNumber}`);
    if (!target) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    target.scrollIntoView({
      behavior: reducedMotion ? "auto" : "smooth",
      block: "start",
    });
  }

  return (
    <div className="rounded-sm border border-border-subtle bg-surface p-5 shadow-card">
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[10px] tracking-[0.14em] text-text-muted uppercase">
          Reading Depth
        </span>
        <span
          data-testid="story-depth-counter"
          className="rounded-sm border border-border-subtle bg-subtle px-2 py-0.5 font-mono text-xs font-medium text-accent tabular-nums"
        >
          {String(activeIndex + 1).padStart(2, "0")} /{" "}
          {String(chapters.length).padStart(2, "0")}
        </span>
      </div>

      {/* Progress Track (GPU Transform Scale) */}
      <div
        aria-hidden="true"
        className="mt-3 h-1 w-full overflow-hidden rounded-sm bg-subtle"
      >
        <div
          className="h-full w-full origin-left bg-accent transition-transform duration-300"
          style={{ transform: `scaleX(${progressRatio})` }}
        />
      </div>

      <nav aria-label="Story chapters" className="mt-5 space-y-1">
        {chapters.map((chapter) => {
          const isActive = chapter.chapterNumber === activeNumber;
          const shortNum = String(chapter.chapterNumber).padStart(2, "0");

          return (
            <button
              key={chapter.chapterNumber}
              type="button"
              onClick={() => handleSelectChapter(chapter.chapterNumber)}
              aria-current={isActive ? "location" : undefined}
              className={cn(
                "flex w-full items-start gap-2.5 rounded-sm border px-3 py-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
                isActive
                  ? "border-accent/50 bg-accent-soft text-text-primary"
                  : "border-transparent text-text-secondary hover:border-border-subtle hover:bg-surface-hover hover:text-text-primary"
              )}
            >
              <span className="mt-0.5 font-mono text-[11px] font-medium text-accent tabular-nums">
                {shortNum}
              </span>
              <span className="min-w-0">
                <span className="block text-xs font-medium">
                  {chapter.eyebrow.replace(/^\d+\s*\/\s*/i, "")}
                </span>
                <span className="mt-0.5 block truncate text-[11px] text-text-muted">
                  {chapter.title}
                </span>
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
