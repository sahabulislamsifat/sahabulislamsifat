"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { Building2, Globe, ShieldCheck, Terminal } from "lucide-react";
import {
  isAbort,
  useOnScreen,
  usePrefersReducedMotion,
  wait,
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
  const onScreen = useOnScreen(rootRef);
  const reduceMotion = usePrefersReducedMotion();

  const candidates = React.useMemo(() => {
    if (projects.length > 0) return projects;
    return [] as HomeProject[];
  }, [projects]);

  const [selectedSlug, setSelectedSlug] = React.useState<string>(
    () => candidates.find((project) => project.slug === "anticyber")?.slug ?? candidates[0]?.slug ?? "fly-with-safety"
  );
  const [paused, setPaused] = React.useState(false);
  const [manual, setManual] = React.useState(false);
  const [editionIndex, setEditionIndex] = React.useState(0);
  const [failedVisualUrl, setFailedVisualUrl] = React.useState<string | null>(null);

  const activeProject =
    candidates.find((p) => p.slug === selectedSlug) ?? candidates[0] ?? null;
  const activeSlug = activeProject?.slug ?? "fly-with-safety";
  const isAnticyber = activeSlug === "anticyber";
  const projectYear = getProjectYear(activeProject);

  React.useEffect(() => {
    if (reduceMotion || !onScreen || paused || manual || candidates.length <= 1) {
      return;
    }
    const abort = new AbortController();

    (async () => {
      while (!abort.signal.aborted) {
        await wait(4800, abort.signal);
        setSelectedSlug((prev) => {
          const currentIndex = candidates.findIndex((p) => p.slug === prev);
          const nextIndex =
            currentIndex >= 0 ? (currentIndex + 1) % candidates.length : 0;
          return candidates[nextIndex]?.slug ?? prev;
        });
      }
    })().catch((error) => {
      if (!isAbort(error)) throw error;
    });

    return () => abort.abort();
  }, [reduceMotion, onScreen, paused, manual, candidates]);

  React.useEffect(() => {
    if (reduceMotion || !onScreen || !isAnticyber) return;
    const timer = window.setInterval(() => {
      setEditionIndex((prev) => (prev + 1) % EDITIONS.length);
    }, 1800);
    return () => window.clearInterval(timer);
  }, [reduceMotion, onScreen, isAnticyber]);

  const choosePreview = (slug: string) => {
    setManual(true);
    setSelectedSlug(slug);
  };

  const toggleCycle = () => {
    if (candidates.length === 0) return;
    const idx = candidates.findIndex((p) => p.slug === activeSlug);
    const next = candidates[(idx + 1) % candidates.length]?.slug ?? activeSlug;
    setManual(false);
    setSelectedSlug(next);
  };

  const currentEdition = EDITIONS[editionIndex] ?? EDITIONS[0];
  const visualUrl = activeProject?.resolvedVisualUrl ?? null;
  const hasRealImage = Boolean(visualUrl && failedVisualUrl !== visualUrl);
  const displayTitle = activeProject
    ? pickLocalizedText(locale, activeProject.title, activeProject.titleBn)
    : "Fly With Safety";
  const displayTagline = activeProject
    ? pickLocalizedText(locale, activeProject.tagline, activeProject.taglineBn)
    : locale === "bn"
      ? "Next.js, TypeScript, Express, Prisma এবং PostgreSQL-এ নির্মিত ফুল-স্ট্যাক আর্কিটেকচার।"
      : "Full-stack architecture across Next.js, TypeScript, Express, Prisma, and PostgreSQL.";
  const displayProductType = activeProject
    ? pickLocalizedText(
        locale,
        activeProject.productType,
        activeProject.productTypeBn
      )
    : locale === "bn"
      ? "ওয়েব অ্যাপ্লিকেশন"
      : "Web Application";
  const displayStatus = activeProject
    ? pickLocalizedText(
        locale,
        activeProject.statusLabel,
        activeProject.statusLabelBn
      )
    : locale === "bn"
      ? "ইঞ্জিনিয়ারড"
      : "Engineered";

  return (
    <TiltTile
      max={3}
      frameClassName={className}
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setPaused(false);
        }
      }}
      className="relative grid min-w-0 gap-6 overflow-hidden p-[clamp(20px,2.6vw,30px)] md:grid-cols-[minmax(0,1fr)_206px] md:gap-6"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -bottom-24 -z-10 size-[420px] rounded-sm bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--theme-accent)_10%,transparent),transparent)]"
      />

      <div ref={rootRef} className="flex min-w-0 flex-col">
        <div className="flex flex-wrap items-center gap-2.5">
          <p className="mono-label m-0 text-muted-foreground">
            {messages.bento.mobileEyebrow}
          </p>
          <MonoLabel tone="accent">{displayProductType}</MonoLabel>
          {projectYear ? (
            <span className="rounded-xs border border-line bg-surface-raised px-2 py-0.5 font-mono text-[10px] text-muted-foreground">
              {projectYear}
            </span>
          ) : null}
        </div>

        <h3 data-par="2" className="mt-4 mb-0 text-headline text-balance">
          {displayTitle}
        </h3>

        <p className="mt-2.5 mb-0 line-clamp-2 max-w-[46ch] text-[15px] leading-[1.58] text-ink-soft">
          {displayTagline}
        </p>

        {activeProject?.techStack.length ? (
          <div
            aria-label={locale === "bn" ? "প্রযুক্তি" : "Technology"}
            className="mt-4 flex min-w-0 flex-nowrap gap-1.5 overflow-x-auto no-scrollbar"
          >
            {activeProject.techStack.slice(0, 4).map((technology) => (
              <span
                key={technology}
                className="shrink-0 rounded-xs border border-line bg-surface-raised px-2 py-1 font-mono text-[10px] text-ink-soft"
              >
                {technology}
              </span>
            ))}
          </div>
        ) : null}

        <dl className="m-0 mt-5 grid grid-cols-2 gap-x-5 gap-y-4">
          <div className="min-w-0">
            <dd className="m-0 font-mono text-[1rem] leading-tight font-[620] tracking-[-0.02em] text-foreground">
              {displayStatus}
            </dd>
            <dt className="mt-1.5 text-[12.5px] leading-[1.4] text-muted-foreground">
              {messages.bento.mobileReleaseLabel}
            </dt>
          </div>
          <div className="min-w-0">
            <dd className="m-0 font-mono text-[1rem] leading-tight font-[620] tracking-[-0.02em] text-foreground">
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
            <dt className="mt-1.5 text-[12.5px] leading-[1.4] text-muted-foreground">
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
                      "pressable h-11 shrink-0 cursor-pointer whitespace-nowrap rounded-xs px-3 text-[12.5px] font-medium transition-[background-color,color,scale] duration-200",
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
              <button
                type="button"
                onClick={toggleCycle}
                title={messages.bento.mobileReplayAria}
                aria-label={messages.bento.mobileReplayAria}
                className="pressable inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-sm border border-line text-[14px] font-medium text-primary-text transition-[background-color,scale] duration-200 hover:bg-primary-soft"
              >
                <span aria-hidden="true">↻</span>
              </button>
            ) : null}
          </div>
        ) : null}

        <div className="mt-auto flex flex-wrap gap-x-3 gap-y-1 pt-5">
          <Link
            href={`/work/${activeSlug}`}
            className="inline-flex min-h-11 items-center gap-1 rounded-sm px-2 text-[14px] font-medium text-primary-text no-underline underline-offset-4 hover:underline"
          >
            {locale === "bn" ? messages.workShowcase.viewCaseStudy : "Case study"}{" "}
            <span aria-hidden="true">→</span>
          </Link>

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

                {isAnticyber && hasRealImage ? (
                  <div className="phone-app relative flex flex-col justify-between bg-[#07090d] text-[#f4f6fa]">
                    <div className="relative z-10 flex items-center justify-between border-b border-white/10 bg-[#07090d]/90 px-3 pt-8 pb-2 font-mono text-[9px] text-[#d4d4d8]">
                      <span>ANTICYBER</span>
                      <span className="text-sky-400">360° GLB</span>
                    </div>

                    <div className="relative flex-1 overflow-hidden">
                      <Image
                        src={visualUrl!}
                        alt="Anticyber interactive 3D sneaker render"
                        fill
                        sizes="210px"
                        quality={75}
                        onError={() => setFailedVisualUrl(visualUrl)}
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
                  </div>
                ) : hasRealImage ? (
                  <div className="phone-app relative flex flex-col justify-between bg-[#0b0d12] text-white">
                    <div className="relative z-10 flex items-center justify-between border-b border-white/10 bg-[#0d1017]/95 px-3 pt-8 pb-2 font-mono text-[9px] text-[#e4e4e7]">
                      <span className="inline-flex items-center gap-1 truncate">
                        <Globe className="size-2.5 shrink-0 text-sky-400" />
                        <span className="truncate">{activeProject?.title}</span>
                      </span>
                      <span className="size-1.5 shrink-0 rounded-full bg-emerald-400" />
                    </div>

                    <div className="relative flex-1 overflow-hidden rounded-xs">
                      <Image
                        src={visualUrl!}
                        alt={`${activeProject?.title ?? "Project"} showcase capture`}
                        fill
                        sizes="210px"
                        quality={75}
                        onError={() => setFailedVisualUrl(visualUrl)}
                        className="rounded-xs object-cover object-top"
                      />
                      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#07090d] via-[#07090d]/60 to-transparent" />
                      <div className="absolute inset-x-2.5 bottom-2 z-10 flex items-center justify-between gap-1 font-mono text-[8.5px] text-zinc-200">
                        <span className="inline-flex items-center gap-1 rounded-xs border border-white/20 bg-[#090b10]/95 px-1.5 py-0.5">
                          <ShieldCheck className="size-2.5 text-sky-400" />
                          <span className="truncate">
                            {activeProject?.techStack[0] ?? "Next.js"}
                          </span>
                        </span>
                        <span className="rounded-xs border border-white/20 bg-[#090b10]/95 px-1.5 py-0.5">
                          {activeProject?.techStack[1] ?? "TypeScript"}
                        </span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="phone-app flex flex-col justify-between bg-[#0b0d12] p-3 pt-9 text-white">
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between font-mono text-[9px] text-sky-400">
                        <span className="inline-flex items-center gap-1">
                          <Building2 className="size-3" />
                          <span>SAAS CORE</span>
                        </span>
                        <Terminal className="size-3" />
                      </div>
                      <p className="text-[12px] leading-tight font-semibold text-white">
                        {activeProject?.title}
                      </p>
                      <div className="space-y-1.5 rounded-xs border border-white/10 bg-white/[0.04] p-2 font-mono text-[8.5px] text-zinc-300">
                        {activeProject?.layersTouched.slice(0, 4).map((layer) => (
                          <div
                            key={layer}
                            className="flex items-center justify-between"
                          >
                            <span>{layer}</span>
                            <span className="text-emerald-400">ACTIVE</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Floating Layer Popping Out in Z */}
            <div className="phone-sheet rounded-sm" data-on="">
              <span className="mx-auto mb-1.5 block h-1 w-7 rounded-xs bg-line-strong" />
              <span className="block truncate text-[11.5px] font-semibold text-foreground">
                {isAnticyber
                  ? `${currentEdition.id} · ${currentEdition.label}`
                  : displayTitle}
              </span>
              <span className="mt-0.5 block truncate text-[9.5px] leading-snug text-muted-foreground">
                {displayProductType}
              </span>
              <span className="mt-2 block rounded-xs bg-primary py-1 text-center font-mono text-[9.5px] font-semibold text-primary-foreground">
                {displayStatus}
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
