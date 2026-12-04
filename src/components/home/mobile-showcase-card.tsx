"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Building2,
  Globe,
  RotateCcw,
  ShieldCheck,
  Terminal,
} from "lucide-react";
import {
  useOnScreen,
  usePrefersReducedMotion,
} from "@/components/motion/home-motion";
import { TiltTile } from "@/components/home/tilt-tile";
import { useHydratedLocale } from "@/components/providers/locale-provider";
import { MonoLabel } from "@/components/ui/portfolio-primitives";
import type { HomeProject } from "@/lib/home-data";
import { pickLocalizedText } from "@/lib/i18n/localize";
import { cn } from "@/lib/utils";

const EDITIONS = [
  { id: "EX-01", label: "Solar Stride", swatch: "#f59e0b" },
  { id: "EX-02", label: "Amethyst", swatch: "#a855f7" },
  { id: "EX-03", label: "Luminous", swatch: "#81bed2" },
  { id: "EX-04", label: "Emerald", swatch: "#10b981" },
] as const;

const LAYER_LABELS_BN: Record<string, string> = {
  Interface: "ইন্টারফেস",
  "Motion & 3D": "মোশন ও 3D",
  API: "এপিআই",
  Access: "অ্যাক্সেস",
  Data: "ডেটা",
  Release: "রিলিজ",
};

const STAGE_CYCLE_MS = 5500;

function getProjectYear(project: HomeProject | null): string | null {
  if (!project) return null;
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

interface MobileShowcaseCardProps {
  projects: HomeProject[];
  className?: string;
}

export function MobileShowcaseCard({
  projects,
  className,
}: MobileShowcaseCardProps) {
  const { locale, messages } = useHydratedLocale();
  const rootRef = React.useRef<HTMLDivElement>(null);
  const phoneStageRef = React.useRef<HTMLDivElement>(null);
  const onScreen = useOnScreen(rootRef);
  const reduceMotion = usePrefersReducedMotion();

  const candidates = React.useMemo(() => {
    if (projects.length > 0) return projects;
    return [] as HomeProject[];
  }, [projects]);

  const initialProjectSlug =
    candidates.find((project) => project.slug === "anticyber")?.slug ??
    candidates[0]?.slug ??
    "";
  const [selectedSlug, setSelectedSlug] = React.useState<string>(
    () => initialProjectSlug
  );
  const [hovered, setHovered] = React.useState(false);
  const [focused, setFocused] = React.useState(false);
  const [dragging, setDragging] = React.useState(false);
  const [cycleResetVersion, setCycleResetVersion] = React.useState(0);
  const [editionIndex, setEditionIndex] = React.useState(0);
  const [failedVisualUrl, setFailedVisualUrl] = React.useState<string | null>(null);
  const remainingCycleRef = React.useRef(STAGE_CYCLE_MS);
  const cycleStartedAtRef = React.useRef<number | null>(null);
  const previousSlugRef = React.useRef<string | undefined>(undefined);
  const cycleResetPendingRef = React.useRef(false);

  const activeProject =
    candidates.find((p) => p.slug === selectedSlug) ?? candidates[0] ?? null;
  const activeSlug = activeProject?.slug ?? "";
  const isSneaker3d = activeProject?.previewVariant === "sneaker3d";
  const rotationPaused = hovered || focused || dragging;
  const projectYear = getProjectYear(activeProject);

  React.useEffect(() => {
    if (previousSlugRef.current !== activeSlug) {
      previousSlugRef.current = activeSlug;
      remainingCycleRef.current = STAGE_CYCLE_MS;
    }
    if (
      reduceMotion ||
      !onScreen ||
      rotationPaused ||
      candidates.length <= 1
    ) {
      return;
    }

    const duration = Math.max(0, remainingCycleRef.current);
    cycleStartedAtRef.current = performance.now();
    const timer = window.setTimeout(() => {
      remainingCycleRef.current = STAGE_CYCLE_MS;
      cycleStartedAtRef.current = null;
      setSelectedSlug((prev) => {
        const currentIndex = candidates.findIndex((p) => p.slug === prev);
        const nextIndex = currentIndex >= 0 ? (currentIndex + 1) % candidates.length : 0;
        return candidates[nextIndex]?.slug ?? prev;
      });
    }, duration);

    return () => {
      window.clearTimeout(timer);
      if (cycleStartedAtRef.current !== null) {
        remainingCycleRef.current = cycleResetPendingRef.current
          ? STAGE_CYCLE_MS
          : Math.max(
              0,
              remainingCycleRef.current -
                (performance.now() - cycleStartedAtRef.current)
            );
        cycleResetPendingRef.current = false;
        cycleStartedAtRef.current = null;
      }
    };
  }, [activeSlug, candidates, cycleResetVersion, onScreen, reduceMotion, rotationPaused]);

  const previousTransitionSlugRef = React.useRef(activeSlug);
  React.useLayoutEffect(() => {
    if (previousTransitionSlugRef.current === activeSlug) return;
    previousTransitionSlugRef.current = activeSlug;
    if (reduceMotion) return;

    const nodes = [rootRef.current, phoneStageRef.current].filter(
      (node): node is HTMLDivElement => node !== null
    );
    const finish: EventListener = (event) => {
      if (event.target === event.currentTarget) {
        if (event.currentTarget instanceof HTMLElement) {
          event.currentTarget.removeAttribute("data-stage-transitioning");
        }
      }
    };
    nodes.forEach((node) => {
      node.addEventListener("animationend", finish);
      node.setAttribute("data-stage-transitioning", "");
    });

    return () => {
      nodes.forEach((node) => {
        node.removeEventListener("animationend", finish);
        node.removeAttribute("data-stage-transitioning");
      });
    };
  }, [activeSlug, reduceMotion]);

  React.useEffect(() => {
    if (reduceMotion || !onScreen || !isSneaker3d) return;
    const timer = window.setInterval(() => {
      setEditionIndex((prev) => (prev + 1) % EDITIONS.length);
    }, 1800);
    return () => window.clearInterval(timer);
  }, [reduceMotion, onScreen, isSneaker3d]);

  const choosePreview = (slug: string) => {
    setSelectedSlug(slug);
  };

  const currentEdition = EDITIONS[editionIndex] ?? EDITIONS[0];
  const displayTitle = activeProject
    ? pickLocalizedText(locale, activeProject.title, activeProject.titleBn)
    : locale === "bn"
      ? "প্রজেক্ট নির্বাচন করুন"
      : "Select a project";
  const displayTagline = messages.bento.mobileStageCaption;
  const displayProductType = activeProject
    ? pickLocalizedText(
        locale,
        activeProject.productType,
        activeProject.productTypeBn
      )
      : locale === "bn"
        ? "ডিভাইস স্টেজ"
        : "Device Stage";
  const displayCategory = activeProject
    ? locale === "bn"
      ? {
          FULL_STACK: "ফুল-স্ট্যাক",
          INTERACTIVE_3D: "ইন্টারঅ্যাক্টিভ 3D",
          AGENCY: "এজেন্সি",
        }[activeProject.category]
      : {
          FULL_STACK: "Full-stack",
          INTERACTIVE_3D: "Interactive 3D",
          AGENCY: "Agency",
        }[activeProject.category]
    : locale === "bn"
      ? "প্রজেক্ট"
      : "Project";
  return (
    <TiltTile
      max={3}
      frameClassName={className}
      onPointerEnter={(event) => {
        if (event.pointerType !== "touch") setHovered(true);
      }}
      onPointerOutCapture={(event) => {
        const nextTarget = event.relatedTarget;
        if (
          !(nextTarget instanceof Node) ||
          !event.currentTarget.contains(nextTarget)
        ) {
          setHovered(false);
        }
      }}
      onPointerDown={() => setDragging(true)}
      onPointerUp={() => setDragging(false)}
      onPointerCancel={() => setDragging(false)}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setFocused(false);
        }
      }}
      className="relative grid min-w-0 gap-6 overflow-hidden p-[clamp(20px,2.6vw,30px)] md:grid-cols-[minmax(0,1fr)_206px] md:gap-6 lg:min-h-[430px]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -bottom-24 -z-10 size-[420px] rounded-sm bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--theme-accent)_10%,transparent),transparent)]"
      />

      <div ref={rootRef} data-device-stage-info="" className="flex min-w-0 flex-col">
        <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
          <p className="mono-label m-0 min-w-0 whitespace-normal text-muted-foreground">
            {messages.bento.mobileEyebrow}
          </p>
          <MonoLabel className="shrink-0 whitespace-nowrap" tone="accent">{displayProductType}</MonoLabel>
          <span className="shrink-0 whitespace-nowrap rounded-xs border border-line px-2 py-0.5 text-[11px] text-muted-foreground">
            {displayCategory}
          </span>
          <span
            aria-hidden={!projectYear}
            className="inline-flex h-6 w-[4.5rem] shrink-0 items-center justify-center whitespace-nowrap rounded-xs border border-line bg-surface-raised px-2 font-mono text-[10px] text-muted-foreground"
          >
            {projectYear ?? ""}
          </span>
        </div>

        <h3 data-par="2" className="mt-4 mb-0 min-h-[5rem] text-headline leading-snug text-balance">
          {displayTitle}
        </h3>

        <p className="mt-2.5 mb-0 min-h-[1.6em] max-w-[46ch] truncate text-[15px] leading-[1.58] text-ink-soft">
          {displayTagline}
        </p>

        <div
          aria-label={locale === "bn" ? "প্রযুক্তি" : "Technology"}
          className="mt-4 flex min-h-8 min-w-0 flex-nowrap gap-1.5 overflow-x-auto no-scrollbar"
        >
          {(activeProject?.techStack ?? []).slice(0, 4).map((technology) => (
            <span
              key={technology}
              className="shrink-0 rounded-xs border border-line bg-surface-raised px-2 py-1 font-mono text-[10px] text-ink-soft"
            >
              {technology}
            </span>
          ))}
        </div>

        <dl className="m-0 mt-5 grid min-h-[7rem] grid-cols-2 gap-x-5 gap-y-4">
          <div className="min-w-0">
            <dd className="m-0 min-h-[2.5rem] font-mono text-[1rem] leading-snug font-[620] tracking-[-0.02em] text-foreground">
              {projectYear ?? displayCategory}
            </dd>
            <dt className="mt-1.5 min-h-[2.5rem] text-[12.5px] leading-[1.4] text-muted-foreground">
              {projectYear
                ? messages.bento.mobileReleaseLabel
                : locale === "bn"
                  ? "ধরন"
                  : "Category"}
            </dt>
          </div>
          <div className="min-w-0">
            <dd className="m-0 min-h-[2.5rem] font-mono text-[1rem] leading-snug font-[620] tracking-[-0.02em] text-foreground">
              {activeProject && activeProject.layersTouched.length > 0
                ? activeProject.layersTouched
                    .slice(0, 3)
                    .map((layer) =>
                      locale === "bn" ? (LAYER_LABELS_BN[layer] ?? layer) : layer
                    )
                    .join(" · ")
                : locale === "bn"
                  ? "ইন্টারফেস · এপিআই · ডেটা"
                  : "UI · API · Data"}
            </dd>
            <dt className="mt-1.5 min-h-[2.5rem] text-[12.5px] leading-[1.4] text-muted-foreground">
              {messages.bento.mobileLayersLabel}
            </dt>
          </div>
        </dl>

        {/* Dynamic Project Selector (supports any number of showInMobileShowcase builds) */}
        {candidates.length > 0 ? (
          <div className="mt-6 flex min-w-0 flex-nowrap items-center gap-2">
            <div
              role="group"
              aria-label={messages.bento.mobileEyebrow}
              className="flex min-w-0 flex-nowrap items-center gap-1 overflow-x-auto no-scrollbar rounded-sm border border-line bg-[color-mix(in_srgb,var(--theme-ink)_3%,transparent)] p-1"
            >
              {candidates.map((item) => {
                const isSelected = activeSlug === item.slug;
                return (
                  <button
                    key={item.slug}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => choosePreview(item.slug)}
                    className={cn(
                      "pressable relative h-11 shrink-0 cursor-pointer overflow-hidden whitespace-nowrap rounded-xs px-3 pb-2 text-[12.5px] font-medium transition-[background-color,color,scale] duration-200",
                      isSelected
                        ? "bg-surface-solid text-foreground shadow-[0_1px_3px_rgb(0_0_0/0.12)]"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {pickLocalizedText(locale, item.title, item.titleBn)}
                  </button>
                );
              })}
            </div>

            {candidates.length > 1 ? (
              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedSlug(initialProjectSlug);
                    setEditionIndex(0);
                    remainingCycleRef.current = STAGE_CYCLE_MS;
                    cycleResetPendingRef.current =
                      cycleStartedAtRef.current !== null;
                    setCycleResetVersion((version) => version + 1);
                  }}
                  title={locale === "bn" ? "প্রথম প্রজেক্টে ফিরুন" : "Reset to first project"}
                  aria-label={locale === "bn" ? "প্রথম প্রজেক্টে ফিরুন" : "Reset project previews"}
                  className="pressable inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-sm border border-line text-primary-text transition-colors hover:bg-primary-soft"
                >
                  <RotateCcw className="size-4" aria-hidden="true" />
                </button>
              </div>
            ) : null}
          </div>
        ) : null}

        <div className="mt-auto flex h-11 min-h-11 max-h-11 flex-nowrap items-center gap-x-3 overflow-x-auto no-scrollbar whitespace-nowrap pt-0">
          {activeProject ? <Link
            href={`/work/${activeSlug}`}
            className="inline-flex min-h-11 items-center gap-1 rounded-sm px-2 text-[14px] font-medium text-primary-text no-underline underline-offset-4 hover:underline"
          >
            {locale === "bn" ? messages.workShowcase.viewCaseStudy : "Case study"}{" "}
            <span aria-hidden="true">→</span>
          </Link> : null}

          {activeProject?.liveUrl ? (
            <a
              href={activeProject.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-1 rounded-sm px-2 text-[14px] font-medium text-primary-text no-underline underline-offset-4 hover:underline"
            >
              {messages.workShowcase.visitLive} <span aria-hidden="true">↗</span>
              <span className="sr-only">, opens in a new tab</span>
            </a>
          ) : null}

          {activeProject?.repoUrl ? (
            <a
              href={activeProject.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-1 rounded-sm px-2 text-[14px] font-medium text-primary-text no-underline underline-offset-4 hover:underline"
            >
              {locale === "bn" ? messages.workShowcase.viewSource : "GitHub"}{" "}
              <span aria-hidden="true">↗</span>
              <span className="sr-only">, opens in a new tab</span>
            </a>
          ) : null}
        </div>
      </div>

      {/* Interactive Device Hardware Stage */}
      <figure className="m-0 flex min-w-0 flex-col items-center justify-center">
        <div
          ref={phoneStageRef}
          data-device-stage-phone=""
          className="phone-stage"
          aria-hidden="true"
          data-par="1"
          data-size="sm"
        >
          <div className="phone" data-preview={activeSlug}>
            <div className="phone-edge" />
            <div className="phone-body">
              <div className="phone-screen">
                <div className="phone-notch" />

                {candidates.map((project) => {
                  const isActive = project.slug === activeSlug;
                  const projectTitle = pickLocalizedText(
                    locale,
                    project.title,
                    project.titleBn
                  );
                  const projectProductType = pickLocalizedText(
                    locale,
                    project.productType,
                    project.productTypeBn
                  );
                  const projectCategory =
                    locale === "bn"
                      ? {
                          FULL_STACK: "ফুল-স্ট্যাক",
                          INTERACTIVE_3D: "ইন্টারঅ্যাক্টিভ 3D",
                          AGENCY: "এজেন্সি",
                        }[project.category]
                      : {
                          FULL_STACK: "Full-stack",
                          INTERACTIVE_3D: "Interactive 3D",
                          AGENCY: "Agency",
                        }[project.category];
                  const projectVisualUrl = project.resolvedVisualUrl;
                  const projectHasRealImage = Boolean(
                    projectVisualUrl && failedVisualUrl !== projectVisualUrl
                  );

                  return (
                    <div
                      key={project.slug}
                      aria-hidden={!isActive}
                      className={cn(
                        "phone-app relative flex flex-col justify-between transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
                        isActive
                          ? "z-10 pointer-events-auto opacity-100"
                          : "z-0 pointer-events-none opacity-0"
                      )}
                    >
                      {project.previewVariant === "sneaker3d" &&
                      projectHasRealImage ? (
                        <>
                          <div className="relative z-10 flex items-center justify-between border-b border-white/10 bg-[#07090d]/90 px-3 pt-8 pb-2 font-mono text-[9px] text-[#d4d4d8]">
                            <span className="truncate">{projectTitle}</span>
                            <span className="text-sky-400">360° GLB</span>
                          </div>

                          <div className="relative flex-1 overflow-hidden bg-[#07090d]">
                            <Image
                              src={projectVisualUrl!}
                              alt={`${projectTitle} interactive 3D preview`}
                              fill
                              sizes="210px"
                              quality={75}
                              onError={() =>
                                setFailedVisualUrl(projectVisualUrl)
                              }
                              className="object-cover object-center"
                            />
                            <div
                              className="pointer-events-none absolute inset-0 transition-colors duration-500"
                              style={{
                                background: `radial-gradient(65% 60% at 50% 60%, color-mix(in srgb, ${currentEdition.swatch} 24%, transparent), transparent 72%)`,
                              }}
                            />
                            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#07090d] via-[#07090d]/70 to-transparent" />

                            <div className="absolute inset-x-2 bottom-2 z-10 grid grid-cols-2 gap-1">
                              {EDITIONS.map((item, idx) => (
                                <span
                                  key={item.id}
                                  className={cn(
                                    "flex items-center gap-1 rounded-xs border px-1.5 py-0.5 font-mono text-[8px]",
                                    idx === editionIndex
                                      ? "border-white/45 bg-[#090b10]/95 text-white"
                                      : "border-white/15 bg-[#090b10]/85 text-[#d4d4d8]"
                                  )}
                                >
                                  <span
                                    className="size-1.5 shrink-0 rounded-full"
                                    style={{ backgroundColor: item.swatch }}
                                  />
                                  <span className="truncate">{item.id}</span>
                                </span>
                              ))}
                            </div>
                          </div>
                        </>
                      ) : projectHasRealImage ? (
                        <>
                          <div className="relative z-10 flex items-center justify-between border-b border-white/10 bg-[#0d1017]/95 px-3 pt-8 pb-2 font-mono text-[9px] text-[#e4e4e7]">
                            <span className="inline-flex items-center gap-1 truncate">
                              <Globe className="size-2.5 shrink-0 text-sky-400" />
                              <span className="truncate">{projectTitle}</span>
                            </span>
                          </div>

                          <div className="relative flex-1 overflow-hidden rounded-xs bg-[#0b0d12]">
                            <Image
                              src={projectVisualUrl!}
                              alt={`${projectTitle} showcase capture`}
                              fill
                              sizes="210px"
                              quality={75}
                              onError={() =>
                                setFailedVisualUrl(projectVisualUrl)
                              }
                              className="rounded-xs object-cover object-top"
                            />
                            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#07090d] via-[#07090d]/60 to-transparent" />
                            <div className="absolute inset-x-2.5 bottom-2 z-10 flex items-center justify-between gap-1 font-mono text-[8.5px] text-zinc-200">
                              {project.techStack.slice(0, 2).map((technology, index) => (
                                <span
                                  key={technology}
                                  className="inline-flex min-w-0 items-center gap-1 rounded-xs border border-white/20 bg-[#090b10]/95 px-1.5 py-0.5"
                                >
                                  {index === 0 ? (
                                    <ShieldCheck className="size-2.5 shrink-0 text-sky-400" />
                                  ) : null}
                                  <span className="truncate">{technology}</span>
                                </span>
                              ))}
                            </div>
                          </div>
                        </>
                      ) : (
                        <div className="flex flex-col justify-between bg-[#0b0d12] p-3 pt-9 text-white">
                          <div className="space-y-2.5">
                            <div className="flex items-center justify-between font-mono text-[9px] text-sky-400">
                              <span className="inline-flex items-center gap-1">
                                <Building2 className="size-3" />
                                <span className="truncate">
                                  {projectCategory.toUpperCase()}
                                </span>
                              </span>
                              <Terminal className="size-3" />
                            </div>
                            <p className="text-[12px] leading-tight font-semibold text-white">
                              {projectTitle}
                            </p>
                            {project.layersTouched.length > 0 ? (
                              <div className="space-y-1.5 rounded-xs border border-white/10 bg-white/[0.04] p-2 font-mono text-[8.5px] text-zinc-300">
                                {project.layersTouched.slice(0, 4).map((layer) => (
                                  <div
                                    key={layer}
                                    className="flex items-center justify-between"
                                  >
                                    <span>{layer}</span>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <p className="m-0 rounded-xs border border-white/10 bg-white/[0.04] p-2 font-mono text-[8.5px] text-zinc-300">
                                {projectCategory} · {projectProductType}
                              </p>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Floating Layer Popping Out in Z */}
            <div className="phone-sheet rounded-sm" data-on="">
              <span className="mx-auto mb-1.5 block h-1 w-7 rounded-xs bg-line-strong" />
              <span className="block truncate text-[11.5px] font-semibold text-foreground">
                {isSneaker3d
                  ? `${currentEdition.id} · ${currentEdition.label}`
                  : displayTitle}
              </span>
              <span className="mt-0.5 block truncate text-[9.5px] leading-snug text-muted-foreground">
                {displayProductType}
              </span>
            </div>
          </div>
        </div>
        <figcaption className="sr-only">
          {messages.bento.mobileEyebrow}
        </figcaption>
      </figure>
    </TiltTile>
  );
}
