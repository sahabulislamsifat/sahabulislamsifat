"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { isOptimizableImageSrc } from "@/lib/image-src";
import { motion, useMotionValue, useTransform, type MotionValue } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  GraduationCap,
  HeartHandshake,
  MapPin,
} from "lucide-react";
import { useDepthTilt } from "@/components/home/use-depth-tilt";
import {
  RollingNumber,
  SpotlightCard,
  useStuckAttribute,
} from "@/components/motion/home-motion";
import { useLocale } from "@/components/providers/locale-provider";
import { CertificatesPreviewer } from "@/components/resume/certificates-previewer";
import { CapabilitiesMatrix } from "@/components/shared/capabilities-matrix";
import { MarkdownProse } from "@/components/shared/markdown-prose";
import { ReadingProgress } from "@/components/shared/reading-progress";
import { buttonVariants } from "@/components/ui/button";
import {
  CopyButton,
  EmptyState,
  MonoLabel,
  PageShell,
  TraceLine,
} from "@/components/ui/portfolio-primitives";
import { pickLocalizedList, pickLocalizedText } from "@/lib/i18n/localize";
import type { ChromeCapabilitySummary } from "@/lib/chrome-data";
import type {
  PublicCertificate,
  PublicSkillTrack,
  PublicStoryChapter,
} from "@/lib/public-pages-data";
import type { SiteConfigPayload } from "@/lib/validations";
import { cn } from "@/lib/utils";
import {
  buildStoryChapterItems,
  getLayerEntries,
  layerLabels,
  splitStoryTitle,
  STORY_LAYERS,
  type StoryChapterItem,
  type StoryLayerId,
} from "./story-chapters";

interface ReadingProgress {
  index: number;
  fraction: number;
}

function computeReadingProgress(
  rects: { top: number; bottom: number }[],
  line: number
): ReadingProgress {
  if (rects.length === 0) return { index: 0, fraction: 0 };
  let best = 0;
  let nearest = Infinity;
  for (const [pos, { top, bottom }] of rects.entries()) {
    const distance = Math.max(top - line, line - bottom, 0);
    if (distance >= nearest) continue;
    best = pos;
    nearest = distance;
    if (distance === 0) break;
  }
  const { top, bottom } = rects[best] ?? { top: 0, bottom: 0 };
  const fraction =
    bottom > top
      ? Math.min(1, Math.max(0, (line - top) / (bottom - top)))
      : Number(line > bottom);
  return { index: best, fraction };
}

function useStoryProgress(chapterIds: readonly string[]) {
  const firstId = chapterIds[0] ?? "";
  const [activeId, setActiveId] = React.useState(firstId);
  const activeIdRef = React.useRef(firstId);
  const progress = useMotionValue<ReadingProgress>({ index: 0, fraction: 0 });

  const select = React.useCallback((id: string) => {
    if (activeIdRef.current === id) return;
    activeIdRef.current = id;
    setActiveId(id);
  }, []);

  React.useEffect(() => {
    if (chapterIds.length === 0) return;
    const elements = chapterIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);
    if (elements.length === 0) return;

    let frame: number | null = null;
    const update = () => {
      const next = computeReadingProgress(
        elements.map((el) => el.getBoundingClientRect()),
        window.innerHeight * 0.28
      );
      const nextId = elements[next.index]?.id ?? firstId;
      const prev = progress.get();
      if (next.index !== prev.index || next.fraction !== prev.fraction) {
        progress.set(next);
      }
      select(nextId);
    };

    const schedule = () => {
      if (frame !== null) return;
      frame = window.requestAnimationFrame(() => {
        frame = null;
        update();
      });
    };

    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);

    let observer: IntersectionObserver | undefined;
    if (typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(schedule, {
        rootMargin: "-18% 0px -62%",
        threshold: 0,
      });
      for (const el of elements) observer.observe(el);
    }

    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      observer?.disconnect();
      if (frame !== null) window.cancelAnimationFrame(frame);
    };
  }, [chapterIds, firstId, progress, select]);

  return [
    chapterIds.includes(activeId) ? activeId : firstId,
    select,
    progress,
  ] as const;
}

function layerState(chapter: StoryChapterItem | undefined, id: StoryLayerId) {
  if (chapter?.layers.includes(id)) return "here";
  if (chapter?.reached.includes(id)) return "reached";
  return undefined;
}

function deepestReached(chapter: StoryChapterItem | undefined): number {
  if (!chapter) return -1;
  let deepest = -1;
  STORY_LAYERS.forEach((layer, index) => {
    if (chapter.reached.includes(layer.id)) deepest = index;
  });
  return deepest;
}

function depthText(
  chapter: StoryChapterItem | undefined,
  locale: "en" | "bn"
): string {
  const isBn = locale === "bn";
  if (!chapter || chapter.reached.length === 0) {
    return isBn ? "স্ট্যাকের শুরুতে" : "Before the stack";
  }
  return isBn
    ? `${STORY_LAYERS.length}টির মধ্যে ${chapter.reached.length}টি স্তরে পৌঁছেছে`
    : `${chapter.reached.length} of ${STORY_LAYERS.length} layers reached`;
}

function LayerStack({
  chapters,
  active,
  onSelect,
}: {
  chapters: readonly StoryChapterItem[];
  active: StoryChapterItem | undefined;
  onSelect: (id: string) => void;
}) {
  const { locale } = useLocale();
  const isBn = locale === "bn";
  const entries = getLayerEntries(chapters);
  const deepest = deepestReached(active);
  const depth =
    STORY_LAYERS.length > 1 ? Math.max(0, deepest) / (STORY_LAYERS.length - 1) : 0;

  return (
    <div className="sd-depth">
      <div className="sd-depth-stack">
        <span aria-hidden="true" className="sd-depth-line" />
        {deepest >= 0 ? (
          <span
            key={active?.domId}
            aria-hidden="true"
            className="sd-depth-dot-track"
            style={{ "--depth": depth } as React.CSSProperties}
          >
            <span className="sd-depth-dot" />
          </span>
        ) : null}
        <ol
          className="sd-depth-list"
          aria-label={isBn ? "স্ট্যাকের স্তরসমূহ" : "Layers of the stack"}
        >
          {entries.map((entry, index) => {
            const state = layerState(active, entry.id);
            const label = isBn ? entry.labelBn : entry.label;
            const inner = (
              <>
                <span aria-hidden="true" className="sd-depth-plane-box">
                  <span className="sd-depth-plane" />
                </span>
                <span className="sd-depth-label">{label}</span>
                {entry.chapter ? (
                  <span className="sd-depth-chapter" aria-hidden="true">
                    {entry.chapter.numeral}
                  </span>
                ) : null}
              </>
            );
            return (
              <li
                key={entry.id}
                className="sd-depth-row"
                data-state={state}
                style={{ "--i": index } as React.CSSProperties}
              >
                {entry.chapter ? (
                  <a
                    href={`#${entry.chapter.domId}`}
                    className="sd-depth-link no-underline"
                    onClick={() => entry.chapter && onSelect(entry.chapter.domId)}
                  >
                    {inner}
                  </a>
                ) : (
                  <span className="sd-depth-link">{inner}</span>
                )}
              </li>
            );
          })}
        </ol>
      </div>
      <p
        className="m-0 mt-4 text-caption text-muted-foreground"
        aria-live="polite"
      >
        {depthText(active, locale)}
      </p>
    </div>
  );
}

function DepthRail({
  chapters,
  activeId,
  onSelect,
  progress,
}: {
  chapters: readonly StoryChapterItem[];
  activeId: string;
  onSelect: (id: string) => void;
  progress: MotionValue<ReadingProgress>;
}) {
  const { locale } = useLocale();
  const isBn = locale === "bn";
  const activeIndex = Math.max(
    0,
    chapters.findIndex((chapter) => chapter.domId === activeId)
  );
  const active = chapters[activeIndex];
  const listRef = React.useRef<HTMLOListElement>(null);
  const geometry = useMotionValue({
    height: 0,
    rows: [] as { top: number; height: number }[],
  });

  const trace = useTransform(() => {
    const { index, fraction } = progress.get();
    const { height, rows } = geometry.get();
    const row = rows[index];
    return height && row ? (row.top + fraction * row.height) / height : 0;
  });

  React.useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const measure = () => {
      const { top, height } = list.getBoundingClientRect();
      const rows = Array.from(list.children, (row) => {
        const box = row.getBoundingClientRect();
        return { top: box.top - top, height: box.height };
      });
      geometry.set({ height, rows });
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(list);
    for (const row of list.children) observer.observe(row);
    return () => observer.disconnect();
  }, [chapters, geometry]);

  return (
    <nav className="sd-rail" aria-label={isBn ? "গল্পের অধ্যায়সমূহ" : "Story chapters"}>
      <div className="sd-rail-head">
        <span className="mono-label text-muted-foreground">
          {isBn ? "অধ্যায় গভীরতা" : "Depth"}
        </span>
        <span className="sd-rail-count" data-numeric="">
          <RollingNumber
            value={activeIndex + 1}
            pad={2}
            className="text-foreground"
          />
          <span className="text-muted-foreground">
            {" "}
            / {chapters.at(-1)?.numeral ?? "04"}
          </span>
        </span>
      </div>

      <LayerStack chapters={chapters} active={active} onSelect={onSelect} />

      <div className="sd-rail-list">
        <TraceLine
          progress={trace}
          className="pointer-events-none absolute inset-y-0 left-0"
        />
        <ol ref={listRef}>
          {chapters.map((chapter, index) => {
            const isActive = chapter.domId === activeId;
            return (
              <li key={chapter.domId}>
                <a
                  href={`#${chapter.domId}`}
                  onClick={() => onSelect(chapter.domId)}
                  aria-current={isActive ? "location" : undefined}
                  data-passed={index < activeIndex ? "" : undefined}
                  className="sd-rail-link no-underline"
                >
                  <span className="sd-rail-num">{chapter.numeral}</span>
                  <span className="sd-rail-title min-w-0">
                    {pickLocalizedText(locale, chapter.title, chapter.titleBn)}
                  </span>
                </a>
              </li>
            );
          })}
        </ol>
      </div>
    </nav>
  );
}

function MiniStack({ chapter }: { chapter: StoryChapterItem | undefined }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 26"
      className="sd-mini-stack"
      focusable="false"
    >
      {STORY_LAYERS.map((layer, index) => {
        const y = 3 + index * 4;
        return (
          <path
            key={layer.id}
            d={`M10 ${y - 2.6} L18.5 ${y} L10 ${y + 2.6} L1.5 ${y} Z`}
            data-state={layerState(chapter, layer.id)}
          />
        );
      })}
    </svg>
  );
}

function DepthBar({
  chapters,
  activeId,
  onSelect,
  progress,
}: {
  chapters: readonly StoryChapterItem[];
  activeId: string;
  onSelect: (id: string) => void;
  progress: MotionValue<ReadingProgress>;
}) {
  const { locale } = useLocale();
  const isBn = locale === "bn";
  const navRef = React.useRef<HTMLElement>(null);
  const detailsRef = React.useRef<HTMLDetailsElement>(null);
  const activeIndex = Math.max(
    0,
    chapters.findIndex((chapter) => chapter.domId === activeId)
  );
  const active = chapters[activeIndex];
  const fill = useTransform(progress, ({ index, fraction }) =>
    chapters.length ? (index + fraction) / chapters.length : 0
  );
  const entries = getLayerEntries(chapters);

  React.useEffect(() => {
    if (detailsRef.current) detailsRef.current.open = false;
  }, [activeId]);

  useStuckAttribute(navRef);

  return (
    <nav
      ref={navRef}
      className="sd-bar"
      aria-label={isBn ? "গল্পের অধ্যায়সমূহ" : "Story chapters"}
    >
      <details ref={detailsRef} className="sd-bar-details group/bar">
        <summary className="sd-bar-summary min-h-11">
          <span className="sd-bar-num" data-numeric="">
            <RollingNumber value={activeIndex + 1} pad={2} />
          </span>
          <span className="min-w-0 flex-1 truncate text-[15px] font-medium">
            {active
              ? pickLocalizedText(locale, active.title, active.titleBn)
              : ""}
          </span>
          <MiniStack chapter={active} />
          <svg
            viewBox="0 0 16 16"
            aria-hidden="true"
            className="size-4 shrink-0 text-muted-foreground transition-[rotate] duration-300 ease-trace group-open/bar:rotate-180"
          >
            <path
              d="m4.5 6.25 3.5 3.5 3.5-3.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <motion.span
            aria-hidden="true"
            className="sd-bar-fill"
            style={{ scaleX: fill }}
          />
        </summary>

        <ol className="sd-bar-list max-md:flex max-md:flex-nowrap max-md:overflow-x-auto max-md:overscroll-x-contain max-md:no-scrollbar">
          {chapters.map((chapter) => (
            <li key={chapter.domId}>
              <a
                href={`#${chapter.domId}`}
                aria-current={chapter.domId === activeId ? "location" : undefined}
                className="sd-bar-link no-underline max-md:min-h-11 max-md:min-w-max max-md:whitespace-nowrap"
                onClick={() => {
                  onSelect(chapter.domId);
                  if (detailsRef.current) detailsRef.current.open = false;
                }}
              >
                <span className="sd-rail-num">{chapter.numeral}</span>
                <span className="min-w-0">
                  {pickLocalizedText(locale, chapter.title, chapter.titleBn)}
                </span>
              </a>
            </li>
          ))}
        </ol>

        <div className="sd-bar-layers">
          <p className="mono-label m-0 text-muted-foreground">
            {depthText(active, locale)}
          </p>
          <ul aria-label={isBn ? "অধ্যায়ের স্তরে যান" : "Jump to layer chapter"}>
            {entries.map((entry) => {
              const label = isBn ? entry.labelBn : entry.label;
              return (
                <li key={entry.id} data-state={layerState(active, entry.id)}>
                  {entry.chapter ? (
                    <a
                      href={`#${entry.chapter.domId}`}
                      className="no-underline"
                      onClick={() => {
                        if (entry.chapter) onSelect(entry.chapter.domId);
                        if (detailsRef.current) detailsRef.current.open = false;
                      }}
                    >
                      {label}
                    </a>
                  ) : (
                    <span>{label}</span>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </details>
    </nav>
  );
}

export function StoryClient({
  siteConfig,
  chapters: rawChapters,
  capabilities,
  skillTracks = [],
  certificates = [],
}: {
  siteConfig: SiteConfigPayload;
  chapters: PublicStoryChapter[];
  capabilities: ChromeCapabilitySummary[];
  skillTracks?: PublicSkillTrack[];
  certificates?: PublicCertificate[];
}) {
  const { locale, messages } = useLocale();
  const isBn = locale === "bn";
  const chapters = React.useMemo(
    () => buildStoryChapterItems(rawChapters),
    [rawChapters]
  );
  const chapterIds = React.useMemo(
    () => chapters.map((chapter) => chapter.domId),
    [chapters]
  );
  const [activeId, setActiveId, progress] = useStoryProgress(chapterIds);
  const rigRef = React.useRef<HTMLDivElement>(null);
  useDepthTilt(rigRef);

  const { identity, contact, quoteBand, biography, bilingualOverrides } =
    siteConfig;
  const headline =
    "Engineering Digital Products With Purpose. Craft That Holds Under Scale.";
  const { lead, rest } = splitStoryTitle(headline);
  const avatarUrl = identity.avatarUrl;
  const quoteText =
    isBn && bilingualOverrides?.quoteTextBn?.trim()
      ? bilingualOverrides.quoteTextBn.trim()
      : quoteBand.quote.trim() || identity.philosophy;
  const behind = chapters.slice(0, 6);
  const orderedEducation = [...biography.education].sort(
    (a, b) => a.sortOrder - b.sortOrder
  );

  return (
    <PageShell width="wide" data-page="story">
      <ReadingProgress />
      <article
        className="min-w-0 [overflow-wrap:anywhere]"
        data-slot="story-article"
        aria-labelledby="story-title"
      >
        {/* Stacked Architectural Card Opening */}
        <header data-slot="story-header" data-poster-host="" className="sd-opening" data-reveal="">
          <div className="min-w-0">
            <p className="mono-label m-0 flex flex-wrap items-center gap-3 text-primary-text">
              <span>{messages.storyPage.eyebrow}</span>
              {chapters.length > 0 ? (
                <span className="text-muted-foreground">
                  {chapters.length}{" "}
                  {isBn ? "অধ্যায় · আর্কিটেকচার ও চর্চা" : "chapters · architecture & craft"}
                </span>
              ) : null}
            </p>

            <h1
              id="story-title"
              className="mt-6 mb-0 max-w-[16ch] text-display [overflow-wrap:anywhere]"
            >
              {isBn
                ? `${messages.storyPage.titleLine1} ${messages.storyPage.titleLine2} ${messages.storyPage.titleLine3}`
                : lead}
              {isBn ? (
                <span className="mt-4 block max-w-[24ch] text-[clamp(1.35rem,2.9vw,2.15rem)] leading-[1.22] font-[620] tracking-[-0.02em] text-muted-foreground">
                  {messages.storyPage.subhead}
                </span>
              ) : rest ? (
                <span className="mt-4 block max-w-[20ch] text-[clamp(1.5rem,3.2vw,2.4rem)] leading-[1.1] font-[620] tracking-[-0.04em] text-muted-foreground">
                  {rest}
                </span>
              ) : null}
            </h1>

            <p className="mt-8 mb-0 max-w-[54ch] text-lead text-ink-soft [overflow-wrap:anywhere]">
              {isBn && bilingualOverrides?.identityPhilosophyBn?.trim()
                ? bilingualOverrides.identityPhilosophyBn.trim()
                : identity.philosophy}
            </p>

            <dl className="sd-meta mt-8 mb-0">
              <div>
                <dt className="mono-label">{isBn ? "বিশেষত্ব" : "Focus"}</dt>
                <dd>
                  {isBn
                    ? bilingualOverrides?.identityTitleBn?.trim() ||
                      messages.hero.defaultTitle
                    : identity.title}
                </dd>
              </div>
              <div>
                <dt className="mono-label">{isBn ? "অবস্থান" : "Based in"}</dt>
                <dd>
                  {isBn
                    ? pickLocalizedText(
                        locale,
                        identity.location,
                        bilingualOverrides?.identityLocationBn || "ঢাকা, বাংলাদেশ"
                      )
                    : identity.location}
                </dd>
              </div>
              <div>
                <dt className="mono-label">{isBn ? "ব্যাপ্তি" : "Depth"}</dt>
                <dd>
                  01 — {String(chapters.length).padStart(2, "0")}{" "}
                  {isBn ? "অধ্যায়" : "chapters"}
                </dd>
              </div>
            </dl>

            {chapters.length > 0 ? (
              <a href={`#${chapters[0]?.domId}`} className="sd-begin pressable mt-10 min-h-11 no-underline">
                <span>{messages.storyPage.readChapter1}</span>
                <span aria-hidden="true" className="sd-begin-arrow">
                  ↓
                </span>
              </a>
            ) : null}
          </div>

          <div
            className="sd-stack"
            data-interactive-surface=""
            data-spotlight=""
            data-reveal=""
            style={{ "--n": behind.length } as React.CSSProperties}
          >
            <div ref={rigRef} className="sd-stack-rig">
              {behind
                .map((chapter, index) => ({ chapter, depth: index + 1 }))
                .reverse()
                .map(({ chapter, depth }) => {
                  const eyebrowText = pickLocalizedText(
                    locale,
                    chapter.eyebrow,
                    chapter.eyebrowBn
                  ).trim();
                  const titleText = pickLocalizedText(
                    locale,
                    chapter.title,
                    chapter.titleBn
                  );
                  return (
                    <div
                      key={chapter.domId}
                      className="sd-plate sd-plate-back"
                      aria-hidden="true"
                      style={{ "--d": depth } as React.CSSProperties}
                    >
                      <span className="sd-plate-tab">
                        <span className="sd-plate-num">{chapter.numeral}</span>
                        <span className="sd-plate-eyebrow">
                          {eyebrowText || titleText}
                        </span>
                      </span>
                    </div>
                  );
                })}

              <div
                className="sd-plate sd-plate-front"
                style={{ "--d": 0 } as React.CSSProperties}
              >
                {avatarUrl ? (
                  isOptimizableImageSrc(avatarUrl) ? (
                    <Image
                      src={avatarUrl}
                      alt={
                        isBn
                          ? `${identity.fullName}-এর প্রতিকৃতি`
                          : `${identity.fullName} portrait`
                      }
                      fill
                      sizes="280px"
                      quality={75}
                      priority
                      className="block size-full rounded-xs object-cover object-[center_18%]"
                    />
                  ) : (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={avatarUrl}
                      alt={
                        isBn
                          ? `${identity.fullName}-এর প্রতিকৃতি`
                          : `${identity.fullName} portrait`
                      }
                      className="block size-full object-cover object-[center_18%]"
                    />
                  )
                ) : (
                  <div className="relative grid size-full place-items-center bg-[radial-gradient(circle_at_75%_18%,color-mix(in_srgb,var(--theme-accent)_22%,transparent),transparent_62%),linear-gradient(170deg,var(--theme-surface-raised),var(--theme-surface-solid))]">
                    <div className="grid justify-items-center gap-2 text-center">
                      <span className="grid size-20 place-items-center rounded-xs bg-foreground text-2xl font-[640] tracking-[-0.04em] text-background">
                        {identity.monogram}
                      </span>
                      <span className="mono-label text-muted-foreground">
                        {identity.handle}
                      </span>
                    </div>
                  </div>
                )}

                <span className="sd-plate-caption mono-label" aria-hidden="true">
                  <span className="sd-plate-caption-layer">
                    {isBn ? "অধ্যায় ০১" : "Chapter 01"}
                  </span>
                  <span className="sd-plate-caption-place">
                    {identity.monogram} · {isBn ? "ঢাকা" : "Dhaka"}
                  </span>
                </span>
              </div>
            </div>
          </div>
        </header>

        {quoteText ? (
          <figure className="sd-quote">
            <span aria-hidden="true" className="sd-quote-mark">
              &ldquo;
            </span>
            <blockquote>
              <p>{quoteText}</p>
            </blockquote>
            <figcaption className="mono-label">
              {identity.fullName} · {isBn ? "কাজের দর্শন" : "operating philosophy"}
            </figcaption>
          </figure>
        ) : null}

        {chapters.length > 0 ? (
          <div className="sd-layout">
            <DepthBar
              chapters={chapters}
              progress={progress}
              activeId={activeId}
              onSelect={setActiveId}
            />
            <div className="sd-rail-col">
              <DepthRail
                chapters={chapters}
                progress={progress}
                activeId={activeId}
                onSelect={setActiveId}
              />
            </div>

            <div className="sd-chapters" data-reveal-stagger="">
              {chapters.map((chapter) => {
                const named = layerLabels(chapter.layers, locale);
                const eyebrow = pickLocalizedText(
                  locale,
                  chapter.eyebrow,
                  chapter.eyebrowBn
                );
                const title = pickLocalizedText(
                  locale,
                  chapter.title,
                  chapter.titleBn
                );
                const bodyMd = pickLocalizedText(
                  locale,
                  chapter.bodyMd,
                  chapter.bodyMdBn
                );
                const takeawayLabel = pickLocalizedText(
                  locale,
                  chapter.takeawayLabel || "What Guided This Chapter",
                  chapter.takeawayLabelBn ||
                    (isBn ? "এই অধ্যায়ের মূল শিক্ষা" : null)
                );
                const takeawayQuote = pickLocalizedText(
                  locale,
                  chapter.takeawayQuote,
                  chapter.takeawayQuoteBn
                );

                return (
                  <section
                    key={chapter.domId}
                    id={chapter.domId}
                    tabIndex={-1}
                    aria-labelledby={chapter.titleId}
                    className="sd-chapter"
                    data-reveal=""
                  >
                    <div className="sd-plane-wrap">
                      <header className="sd-plane">
                        <span aria-hidden="true" className="sd-numeral">
                          {chapter.numeral}
                        </span>
                        <div className="min-w-0">
                          <p className="mono-label m-0 text-primary-text [overflow-wrap:anywhere]">
                            {eyebrow}
                          </p>
                          <h2
                            id={chapter.titleId}
                            className="mt-3 mb-0 text-[clamp(1.75rem,3.6vw,2.75rem)] leading-[1.04] font-[640] tracking-[-0.04em] [overflow-wrap:anywhere]"
                          >
                            <span className="sr-only">
                              {isBn
                                ? `অধ্যায় ${chapter.numeral}: `
                                : `Chapter ${chapter.numeral}: `}
                            </span>
                            {title}
                          </h2>
                          {named.length > 0 ? (
                            <p className="sd-layers mono-label">
                              {named.join(" · ")}
                            </p>
                          ) : null}
                        </div>
                      </header>
                    </div>

                    <div className="sd-body">
                      <MarkdownProse content={bodyMd} />
                    </div>

                    {takeawayQuote.trim() ? (
                      <figure
                        className="sd-takeaway"
                        data-interactive-surface=""
                        data-spotlight=""
                        data-reveal=""
                      >
                        <figcaption className="mono-label">
                          {takeawayLabel}
                        </figcaption>
                        <blockquote>
                          <p>&ldquo;{takeawayQuote}&rdquo;</p>
                        </blockquote>
                      </figure>
                    ) : null}
                  </section>
                );
              })}
            </div>
          </div>
        ) : (
          <EmptyState
            level={2}
            title={
              isBn
                ? "অধ্যায়গুলো হালনাগাদ করা হচ্ছে।"
                : "Chapters are being revised."
            }
            description={
              isBn
                ? "প্রকাশিত হলে এখানে প্রকৌশল জীবনের অধ্যায়গুলো দেখা যাবে।"
                : "The narrative chapters will appear here once published."
            }
          />
        )}

        {/* Story Handoff Strip */}
        <section className="sd-end" aria-labelledby="story-end-title">
          <div className="sd-end-plane">
            <MonoLabel tone="muted">
              {isBn ? "গল্পের সমাপ্তি" : "End of the story"}
            </MonoLabel>
            <h2 id="story-end-title" className="mt-5 mb-0 max-w-[20ch] text-title">
              {isBn
                ? "ইন্টারফেস থেকে অবকাঠামো — সুচিন্তিত সিস্টেম।"
                : "Thoughtful systems, from interface to infrastructure."}
            </h2>
            <p className="mt-5 mb-0 max-w-[52ch] text-lead text-ink-soft">
              {isBn
                ? "এই পর্যন্তই আমার পথচলা। সম্পন্ন কাজগুলো দেখুন, সংক্ষিপ্ত সিভি পড়ুন, অথবা সরাসরি আলোচনা শুরু করুন।"
                : "That is the path so far. Explore completed work, read the concise résumé, or open a conversation."}
            </p>
          </div>

          <ul
            className="sd-handoff"
            aria-label={isBn ? "পরবর্তী গন্তব্য" : "Where to go next"}
          >
            <li>
              <SpotlightCard as="article" className="sd-handoff-card">
                <MonoLabel tone="muted">
                  {isBn
                    ? "পরবর্তী · কাজসমূহ · ১০টি প্রজেক্ট"
                    : "Next · Work · 10 builds"}
                </MonoLabel>
                <h3 className="text-headline">
                  <Link
                    href="/work"
                    className="sd-handoff-link text-foreground no-underline after:absolute after:inset-0 after:rounded-sm"
                  >
                    {isBn
                      ? "সম্পূর্ণ কাজের তালিকা দেখুন"
                      : "Explore the full work ledger"}
                  </Link>
                </h3>
                <p>
                  {isBn
                    ? "প্রোডাকশন সিস্টেম, ক্লায়েন্ট স্টুডিও বিল্ড ও কারিগরি নোটসহ 3D ইন্টারফেস।"
                    : "Production systems, client studio builds, and 3D interfaces with technical notes."}
                </p>
                <span aria-hidden="true" className="sd-handoff-arrow">
                  →
                </span>
              </SpotlightCard>
            </li>

            <li>
              <SpotlightCard as="article" className="sd-handoff-card">
                <MonoLabel tone="muted">
                  {isBn ? "জীবনবৃত্তান্ত · A4 প্রিন্ট" : "Curriculum Vitae · A4"}
                </MonoLabel>
                <h3 className="text-headline">
                  <Link
                    href="/resume"
                    className="sd-handoff-link text-foreground no-underline after:absolute after:inset-0 after:rounded-sm"
                  >
                    {isBn
                      ? "প্রিন্টযোগ্য ইঞ্জিনিয়ারিং সিভি"
                      : "Printable engineering résumé"}
                  </Link>
                </h3>
                <p>
                  {isBn
                    ? "কর্মঅভিজ্ঞতা, সম্পন্ন প্ল্যাটফর্ম এবং স্বচ্ছ দক্ষতার স্তরসংবলিত সিভি।"
                    : "Printable résumé covering roles, production platforms, and honest capability tiers."}
                </p>
                <span aria-hidden="true" className="sd-handoff-arrow">
                  →
                </span>
              </SpotlightCard>
            </li>

            <li>
              <SpotlightCard as="article" className="sd-handoff-card">
                <MonoLabel tone="muted">
                  {isBn ? "যোগাযোগ" : "Contact"}
                </MonoLabel>
                <h3 className="text-headline">
                  {isBn ? "চলুন একসাথে কাজ করি।" : "Let\u2019s work together."}
                </h3>
                <p>
                  {isBn
                    ? pickLocalizedText(
                        locale,
                        contact.availabilityNote,
                        contact.availabilityNoteBn
                      )
                    : contact.availabilityNote}
                </p>
                {contact.email ? (
                  <div className="relative z-[1] mt-auto flex flex-wrap items-center gap-2 pt-5">
                    <a
                      className={cn(buttonVariants(), "no-underline")}
                      href={`mailto:${contact.email}`}
                    >
                      {messages.contact.sendEmail}
                    </a>
                    <CopyButton
                      value={contact.email}
                      label={messages.contact.copyEmail}
                      copiedLabel={isBn ? "কপি হয়েছে" : "Copied"}
                      announcement={messages.contact.copied}
                      variant="ghost"
                    />
                  </div>
                ) : null}
              </SpotlightCard>
            </li>
          </ul>
        </section>

        {/* Full Verified Biography & Community Profile */}
        <section
          aria-labelledby="biography-heading"
          className="mt-[clamp(64px,9vw,120px)] border-t border-line pt-[clamp(48px,7vw,88px)]"
        >
          <div className="mb-10 max-w-[66ch]">
            <MonoLabel tone="accent" className="mb-3 block">
              {messages.storyPage.bioEyebrow}
            </MonoLabel>
            <h2
              id="biography-heading"
              className="m-0 text-title tracking-[-0.035em] text-foreground"
            >
              {messages.storyPage.bioHeading}
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {/* Academic Path — Dhaka Central University First */}
            <SpotlightCard as="section" className="p-6">
              <div className="flex items-center justify-between gap-2 border-b border-line pb-3.5">
                <div className="flex items-center gap-2 text-primary-text">
                  <GraduationCap className="size-4" aria-hidden="true" />
                  <MonoLabel tone="accent">
                    {messages.storyPage.educationHeading}
                  </MonoLabel>
                </div>
                <MonoLabel tone="muted" data-numeric="">
                  {String(orderedEducation.length).padStart(2, "0")}
                </MonoLabel>
              </div>

              <ul className="m-0 mt-4 grid list-none divide-y divide-line p-0">
                {orderedEducation.map((edu, index) => (
                  <li key={edu.id} className="py-3 first:pt-0 last:pb-0">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="m-0 text-[15.5px] font-semibold text-foreground">
                        {pickLocalizedText(locale, edu.degree, edu.degreeBn)}
                      </h3>
                      <span className="font-mono text-[11px] text-primary-text">
                        {pickLocalizedText(locale, edu.period, edu.periodBn)}
                      </span>
                    </div>
                    <p className="m-0 mt-1 text-[14px] text-ink-soft">
                      {edu.institutionUrl ? (
                        <a
                          href={edu.institutionUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-medium text-foreground no-underline underline-offset-4 hover:text-primary-text hover:underline"
                        >
                          <span>
                            {pickLocalizedText(
                              locale,
                              edu.institution,
                              edu.institutionBn
                            )}
                          </span>
                          <ArrowUpRight className="size-3.5" aria-hidden="true" />
                        </a>
                      ) : (
                        pickLocalizedText(
                          locale,
                          edu.institution,
                          edu.institutionBn
                        )
                      )}
                    </p>
                    <p className="m-0 mt-1 font-mono text-[11.5px] text-muted-foreground">
                      {pickLocalizedText(locale, edu.result, edu.resultBn)}
                      {edu.status
                        ? ` · ${pickLocalizedText(locale, edu.status, edu.statusBn)}`
                        : ""}
                      {index === 0
                        ? isBn
                          ? " · প্রধান বিশ্ববিদ্যালয়"
                          : " · Primary University"
                        : ""}
                    </p>
                  </li>
                ))}
              </ul>
            </SpotlightCard>

            {/* Teaching & Community */}
            <div className="grid grid-cols-1 gap-4">
              <SpotlightCard as="section" className="p-6">
                <div className="flex items-center justify-between gap-2 border-b border-line pb-3.5">
                  <div className="flex items-center gap-2 text-primary-text">
                    <BookOpen className="size-4" aria-hidden="true" />
                    <MonoLabel tone="accent">
                      {messages.storyPage.teachingHeading}
                    </MonoLabel>
                  </div>
                  <MonoLabel tone="muted">
                    {pickLocalizedText(
                      locale,
                      biography.teaching.period,
                      biography.teaching.periodBn
                    )}
                  </MonoLabel>
                </div>

                <h3 className="mt-4 mb-0 text-[16px] font-semibold text-foreground">
                  {pickLocalizedText(
                    locale,
                    biography.teaching.role,
                    biography.teaching.roleBn
                  )}
                </h3>
                <p className="mt-2 mb-0 text-[14px] leading-[1.65] text-ink-soft">
                  {pickLocalizedText(
                    locale,
                    biography.teaching.summary,
                    biography.teaching.summaryBn
                  )}
                </p>
              </SpotlightCard>

              <SpotlightCard as="section" className="p-6">
                <div className="flex items-center gap-2 border-b border-line pb-3.5 text-primary-text">
                  <HeartHandshake className="size-4" aria-hidden="true" />
                  <MonoLabel tone="accent">
                    {messages.storyPage.communityHeading}
                  </MonoLabel>
                </div>

                <div className="mt-4 space-y-4">
                  {biography.community.map((item) => (
                    <div key={item.id}>
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h3 className="m-0 text-[15.5px] font-semibold text-foreground">
                          {pickLocalizedText(
                            locale,
                            item.organization,
                            item.organizationBn
                          )}
                        </h3>
                        <MonoLabel tone="muted">
                          {pickLocalizedText(
                            locale,
                            item.period,
                            item.periodBn
                          )}
                        </MonoLabel>
                      </div>
                      <p className="m-0 mt-1 font-mono text-[11.5px] text-primary-text">
                        {pickLocalizedText(locale, item.role, item.roleBn)} ·{" "}
                        {pickLocalizedText(
                          locale,
                          item.context,
                          item.contextBn
                        )}
                      </p>
                      <p className="m-0 mt-1.5 text-[14px] leading-[1.6] text-ink-soft">
                        {pickLocalizedText(
                          locale,
                          item.summary,
                          item.summaryBn
                        )}
                      </p>
                    </div>
                  ))}
                </div>
              </SpotlightCard>
            </div>
          </div>

          {/* Roots, Languages & Personal Strengths */}
          <SpotlightCard as="section" className="mt-4 p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3.5">
              <div className="flex items-center gap-2 text-primary-text">
                <MapPin className="size-4" aria-hidden="true" />
                <MonoLabel tone="accent">
                  {messages.storyPage.rootsHeading}
                </MonoLabel>
              </div>
              <MonoLabel tone="muted">
                {pickLocalizedText(
                  locale,
                  biography.roots.hometown,
                  biography.roots.hometownBn
                )}{" "}
                →{" "}
                {pickLocalizedText(
                  locale,
                  biography.roots.currentBase,
                  biography.roots.currentBaseBn
                )}
              </MonoLabel>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-6 md:grid-cols-3">
              <div>
                <MonoLabel tone="muted" className="block">
                  {messages.storyPage.languagesLabel}
                </MonoLabel>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {biography.roots.languages.map((lang) => (
                    <span
                      key={lang.name}
                      className="rounded-xs border border-line bg-surface-raised px-2.5 py-1 font-mono text-[11.5px] text-foreground"
                    >
                      {pickLocalizedText(locale, lang.name, lang.nameBn)} ·{" "}
                      {pickLocalizedText(locale, lang.level, lang.levelBn)}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <MonoLabel tone="muted" className="block">
                  {messages.storyPage.interestsLabel}
                </MonoLabel>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {pickLocalizedList(
                    locale,
                    biography.roots.interests,
                    biography.roots.interestsBn
                  ).map((interest) => (
                    <span
                      key={interest}
                      className="rounded-xs border border-line bg-surface-raised px-2.5 py-1 text-[12px] text-ink-soft"
                    >
                      {interest}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <MonoLabel tone="muted" className="block">
                  {messages.storyPage.softSkillsLabel}
                </MonoLabel>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {pickLocalizedList(
                    locale,
                    biography.roots.softSkills,
                    biography.roots.softSkillsBn
                  ).map((skill) => (
                    <span
                      key={skill}
                      className="rounded-xs border border-primary-text/25 bg-accent-soft px-2.5 py-1 text-[12px] text-primary-text"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </SpotlightCard>
        </section>

        {/* Extensible Skill Tracks & Tiered Capabilities Matrix */}
        <section
          aria-labelledby="capabilities-heading"
          className="mt-[clamp(64px,9vw,120px)] border-t border-line pt-[clamp(48px,7vw,88px)]"
        >
          <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
            <div className="min-w-0">
              <MonoLabel tone="accent" className="mb-3 block">
                {messages.storyPage.capabilitiesEyebrow}
              </MonoLabel>
              <h2
                id="capabilities-heading"
                className="m-0 max-w-[24ch] text-title tracking-[-0.035em] text-foreground"
              >
                {messages.storyPage.capabilitiesTitle}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                href="/now"
                className={cn(buttonVariants({ variant: "outline" }), "gap-2 no-underline")}
              >
                <span>{isBn ? "বর্তমান দেখুন (/now)" : "See /now"}</span>
                <ArrowRight aria-hidden="true" className="size-4 text-primary-text" />
              </Link>
              <Link
                href="/work"
                className={cn(buttonVariants({ variant: "outline" }), "gap-2 no-underline")}
              >
                <span>{isBn ? "প্রজেক্ট দেখুন" : "Browse projects"}</span>
                <ArrowRight aria-hidden="true" className="size-4 text-primary-text" />
              </Link>
            </div>
          </div>

          <CapabilitiesMatrix capabilities={capabilities} skillTracks={skillTracks} />

          <CertificatesPreviewer
            certificates={certificates}
            className="mt-10"
          />
        </section>
      </article>
    </PageShell>
  );
}
