"use client";

import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import {
  prefersReducedMotion,
  usePointerFine,
  usePrefersReducedMotion,
} from "@/components/motion/home-motion";
import { useLocale } from "@/components/providers/locale-provider";
import {
  MonoLabel,
  Section,
  SectionHeading,
  TagList,
} from "@/components/ui/portfolio-primitives";
import type { SiteConfigPayload } from "@/lib/validations";
import { cn } from "@/lib/utils";

const BUILD_START_MS = 260;
const BUILD_STEP_MS = 320;
const BUILD_SETTLE_MS = 1280;
const BUILD_IN_VIEW = 0.6;

type Phase = "standing" | "armed" | "building";

interface SupportPillar {
  id: string;
  label: string;
  without: string;
  title: string;
  description: string;
  tools: string[];
}

const LAYER_META: ReadonlyArray<{
  match: (title: string) => boolean;
  id: string;
  label: string;
  without: string;
  headline: string;
}> = [
  {
    match: (t) => t.toLowerCase().includes("interface") || t.toLowerCase().includes("ui"),
    id: "interface",
    label: "Interface",
    without: "Layouts jump on load and controls lock up before interactions land.",
    headline: "Deterministic App Router & accessible UI systems",
  },
  {
    match: (t) => t.toLowerCase().includes("motion") || t.toLowerCase().includes("3d"),
    id: "motion-3d",
    label: "Motion & 3D",
    without: "Camera orbits stutter and transitions drop frames across devices.",
    headline: "GPU-composited physics & Draco/WebP 3D rendering",
  },
  {
    match: (t) => t.toLowerCase().includes("api") || t.toLowerCase().includes("payment"),
    id: "api-payments",
    label: "API & Payments",
    without: "The screen says saved, while the server or payment webhook never commits.",
    headline: "Schema-validated APIs & server-verified webhooks",
  },
  {
    match: (t) =>
      t.toLowerCase().includes("access") ||
      t.toLowerCase().includes("auth") ||
      t.toLowerCase().includes("rbac"),
    id: "auth-rbac",
    label: "Auth & RBAC",
    without: "One tenant or role can view records meant exclusively for another.",
    headline: "Allowlisted OAuth, four-tier RBAC & TOTP verification",
  },
  {
    match: (t) =>
      t.toLowerCase().includes("data") ||
      t.toLowerCase().includes("postgres") ||
      t.toLowerCase().includes("prisma"),
    id: "data",
    label: "Data",
    without: "A schema change leaves draft state and production records drifting apart.",
    headline: "Relational PostgreSQL models & atomic draft/live swaps",
  },
  {
    match: (t) =>
      t.toLowerCase().includes("release") ||
      t.toLowerCase().includes("infra") ||
      t.toLowerCase().includes("vercel"),
    id: "releases",
    label: "Releases",
    without: "A deployment serves stale ISR caches or takes down an active route.",
    headline: "Vercel Edge delivery, tag revalidation & direct R2 media",
  },
];

function buildSupports(
  stackLayers: SiteConfigPayload["stackLayers"],
  messages: ReturnType<typeof useLocale>["messages"]
): SupportPillar[] {
  return stackLayers.map((layer, idx) => {
    const matched = LAYER_META.find((meta) => meta.match(layer.title));
    const pillarId = matched?.id ?? `layer-${layer.index || idx + 1}`;
    const msgPillar =
      messages.resilience.pillars[
        pillarId as keyof typeof messages.resilience.pillars
      ];
    return {
      id: pillarId,
      label: msgPillar?.label ?? matched?.label ?? layer.title,
      without:
        msgPillar?.without ??
        matched?.without ??
        messages.resilience.degradedHint,
      title: msgPillar?.headline ?? matched?.headline ?? layer.title,
      description:
        layer.roleBn && messages.resilience.steadyStatus.includes("ঠিকঠাক")
          ? layer.roleBn
          : layer.role,
      tools: [...layer.stack],
    };
  });
}

function plateSagMulti(
  removedIndices: readonly number[],
  count: number
): { tilt: number; drop: number; pivot: string } {
  if (removedIndices.length === 0 || count < 2) {
    return { tilt: 0, drop: 0, pivot: "50%" };
  }
  const mid = (count - 1) / 2;
  const avgSide =
    removedIndices.reduce((acc, idx) => acc + (idx - mid) / mid, 0) /
    removedIndices.length;

  const extraFactor = removedIndices.length > 1 ? 1.25 : 1;
  const centerProximity = 1 - Math.min(1, Math.abs(avgSide));
  const dropBase = 3 + centerProximity * 9 + (removedIndices.length - 1) * 2.5;

  return {
    tilt: Number((avgSide * 1.6 * extraFactor).toFixed(2)),
    drop: Number(Math.min(18, dropBase).toFixed(1)),
    pivot: avgSide < -0.05 ? "100%" : avgSide > 0.05 ? "0%" : "50%",
  };
}

export function ArchitecturePillarsDemo({
  stackLayers = [],
}: {
  stackLayers?: SiteConfigPayload["stackLayers"];
}) {
  const { locale, messages } = useLocale();
  const baseId = useId();
  const supports = buildSupports(stackLayers, messages);
  const count = supports.length;

  const reducedMotion = usePrefersReducedMotion();
  const pointerFine = usePointerFine();
  const [removedIds, setRemovedIds] = useState<string[]>([]);
  const [mobilePillarIndex, setMobilePillarIndex] = useState(0);
  const [hovered, setHovered] = useState<string | null>(null);
  const [phase, setPhase] = useState<Phase>("standing");
  const [buildPlaced, setBuildPlaced] = useState(0);
  const [buildSkipped, setBuildSkipped] = useState(false);
  const [announce, setAnnounce] = useState(false);

  const sceneRef = useRef<HTMLDivElement>(null);
  const checkedScene = useRef(false);
  const controlRefs = useRef(new Map<string, HTMLButtonElement>());
  const hasSupports = count > 0;

  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene || checkedScene.current) return;
    checkedScene.current = true;
    if (prefersReducedMotion() || typeof IntersectionObserver === "undefined") {
      return;
    }
    const rafId = window.requestAnimationFrame(() => {
      if (scene.getBoundingClientRect().top < window.innerHeight) {
        return;
      }
      setPhase("armed");
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [hasSupports]);

  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene || phase !== "armed" || reducedMotion) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry || entry.intersectionRatio < BUILD_IN_VIEW) return;
        observer.disconnect();
        const nextPhase = prefersReducedMotion() ? "standing" : "building";
        setPhase((current) => (current === "armed" ? nextPhase : current));
      },
      { threshold: BUILD_IN_VIEW }
    );
    observer.observe(scene);
    return () => observer.disconnect();
  }, [phase, reducedMotion]);

  useEffect(() => {
    if (reducedMotion || phase !== "building") return;
    const delay =
      buildPlaced === 0
        ? BUILD_START_MS
        : buildPlaced < count
          ? BUILD_STEP_MS
          : BUILD_SETTLE_MS;
    const timer = window.setTimeout(() => {
      if (buildPlaced < count) setBuildPlaced(buildPlaced + 1);
      else setPhase("standing");
    }, delay);
    return () => window.clearTimeout(timer);
  }, [phase, buildPlaced, count, reducedMotion]);

  if (!hasSupports) return null;

  const validRemovedIds = removedIds.filter((id) =>
    supports.some((s) => s.id === id)
  );
  const removedIndices = validRemovedIds
    .map((id) => supports.findIndex((s) => s.id === id))
    .filter((idx) => idx >= 0);

  const lastRemovedId = validRemovedIds[validRemovedIds.length - 1] ?? null;
  const activeOutIndex = lastRemovedId
    ? supports.findIndex((s) => s.id === lastRemovedId)
    : -1;
  const activeOut = activeOutIndex >= 0 ? supports[activeOutIndex] : null;
  const broken = removedIndices.length > 0;
  const mobilePillar = supports[mobilePillarIndex] ?? supports[0];

  const takeOver = () => {
    setBuildSkipped(phase !== "standing");
    setPhase("standing");
    setAnnounce(true);
  };

  const toggle = (id: string) => {
    takeOver();
    setRemovedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const restoreAll = () => {
    takeOver();
    const restoreTarget = lastRemovedId;
    setRemovedIds([]);
    if (restoreTarget) {
      controlRefs.current.get(restoreTarget)?.focus();
    }
  };

  const placed = reducedMotion || phase === "standing" ? count : buildPlaced;
  const building = placed < count;
  const missingRatio = building ? (count - placed) / count : 0;

  const { tilt, drop, pivot } = building
    ? {
        tilt: Number((missingRatio * 2.4).toFixed(2)),
        drop: Number((missingRatio * 12).toFixed(1)),
        pivot: "0%",
      }
    : plateSagMulti(removedIndices, count);

  return (
    <Section
      aria-labelledby="approach-title"
      spacing="compact"
      className="text-foreground"
    >
      <SectionHeading
        id="approach-title"
        eyebrow={messages.resilience.eyebrow}
        title={messages.resilience.title}
        description={messages.resilience.description}
      />

      <div
        data-slot="supports"
        data-spotlight=""
        data-interactive-surface=""
        className="hw relative isolate min-w-0 overflow-hidden rounded-sm border border-line bg-surface-solid px-[clamp(20px,4vw,56px)] pt-[clamp(28px,4vw,52px)] pb-[clamp(20px,3vw,36px)] shadow-raised transition-colors duration-200"
        style={
          {
            "--n": count,
            "--tilt": `${tilt}deg`,
            "--drop": `${drop}px`,
            "--pivot": pivot,
          } as CSSProperties
        }
        data-broken={broken ? "" : undefined}
        data-building={building ? "" : undefined}
        data-intro={phase === "building" && !reducedMotion ? "" : undefined}
        data-armed={phase === "armed" && !reducedMotion ? "" : undefined}
        data-build-skipped={buildSkipped ? "" : undefined}
      >
        <div
          aria-hidden="true"
          className="hw-glow pointer-events-none absolute inset-x-0 -top-40 -z-10 mx-auto h-[420px] w-[min(900px,100%)] rounded-sm"
        />

        <div
          className="hw-readouts grid min-h-[18rem] min-w-0"
          data-desktop-only=""
          aria-live={announce ? "polite" : "off"}
          aria-atomic="true"
        >
          <div className="hw-readout" data-on={!broken ? "" : undefined} inert={broken}>
            <p
              className={cn(
                "mono-label m-0 flex items-center gap-2 transition-colors duration-300",
                building ? "text-primary-text" : "text-success"
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  "size-1.5 rounded-full transition-colors duration-300",
                  building ? "bg-primary" : "bg-success"
                )}
              />
              <span aria-hidden="true">
                {building
                  ? `${placed} / ${count} ${messages.resilience.inPlaceSuffix}`
                  : `${messages.resilience.allPrefix} ${count} ${messages.resilience.inPlaceSuffix}`}
              </span>
              <span className="sr-only">
                {messages.resilience.allPrefix} {count} {messages.resilience.inPlaceSuffix}
              </span>
            </p>
            <p className="hw-line m-0 mt-4">{messages.resilience.steadyStatus}</p>
            <p className="m-0 mt-4 max-w-[58ch] text-body text-ink-soft">
              {messages.resilience.steadySubcopy}
            </p>
          </div>

          {supports.map((support, index) => {
            const isSelected = index === activeOutIndex;
            return (
              <div
                key={support.id}
                className="hw-readout"
                data-on={isSelected ? "" : undefined}
                inert={!isSelected}
              >
                <p className="mono-label m-0 flex items-center gap-2 text-signal">
                  <span
                    aria-hidden="true"
                    className="size-1.5 rounded-full bg-signal"
                  />
                  <span>
                    {messages.resilience.withoutPrefix}{" "}
                    {locale === "bn" ? support.label : support.label.toLowerCase()}
                    {removedIndices.length > 1
                      ? ` · ${removedIndices.length}/${count} ${messages.resilience.removedSuffix}`
                      : ""}
                  </span>
                </p>
                <p className="hw-line m-0 mt-4">{support.without}</p>
                <div className="mt-5 grid min-w-0 gap-1.5 border-l-2 border-primary-line/50 pl-4">
                  <p className="m-0 text-small text-muted-foreground">
                    {messages.resilience.builtAgainstPrefix}{" "}
                    <span className="font-semibold text-foreground">
                      {support.title}
                    </span>
                  </p>
                  <p className="m-0 max-w-[62ch] text-small text-ink-soft">
                    {support.description}
                  </p>
                  {support.tools.length > 0 ? (
                    <TagList items={support.tools} className="mt-1.5" />
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-5 grid min-w-0 gap-3 lg:hidden" data-slot="mobile-pillar-inspector">
          <div
            role="group"
            aria-label={messages.resilience.eyebrow}
            className="flex snap-x snap-mandatory gap-2 overflow-x-auto overscroll-x-contain pb-1"
          >
            {supports.map((support, index) => {
              const active = index === mobilePillarIndex;
              const number = new Intl.NumberFormat(
                locale === "bn" ? "bn-BD" : "en-US",
                { minimumIntegerDigits: 2 }
              ).format(index + 1);
              return (
                <button
                  key={support.id}
                  type="button"
                  aria-pressed={active}
                  aria-label={`${number} ${support.label}`}
                  onClick={() => setMobilePillarIndex(index)}
                  className={cn(
                    "pressable inline-flex min-h-11 min-w-[76px] shrink-0 snap-start items-center justify-center gap-2 rounded-xs border px-3 text-[12px] font-medium transition-colors",
                    active
                      ? "border-primary-text/35 bg-accent-soft text-primary-text"
                      : "border-line bg-surface-raised text-ink-soft"
                  )}
                >
                  <span className="font-mono text-[10px] text-muted-foreground">
                    {number}
                  </span>
                  <span>{support.label}</span>
                </button>
              );
            })}
          </div>

          {mobilePillar ? (
            <article className="min-w-0 rounded-sm border border-line bg-surface-raised/70 p-4">
              <MonoLabel tone="accent">{mobilePillar.label}</MonoLabel>
              <h3 className="mt-2 mb-0 text-[17px] leading-snug font-semibold tracking-tight text-foreground">
                {mobilePillar.title}
              </h3>
              <p className="mt-2 mb-0 text-[14px] leading-[1.6] text-ink-soft">
                {mobilePillar.description}
              </p>
              {mobilePillar.tools.length > 0 ? (
                <TagList items={mobilePillar.tools} className="mt-3" />
              ) : null}
            </article>
          ) : null}
        </div>

        {/* Overhead plate & 3D cylindrical support columns */}
        <div
          ref={sceneRef}
          data-desktop-only=""
          aria-hidden="true"
          className="hw-scene mt-[clamp(28px,4vw,44px)]"
        >
          <div className="hw-plate">
            <span className="hw-plate-name">{messages.resilience.systemBoundary}</span>
            <span className="hw-plate-status">
              <span className="hw-plate-dot" />
              <span className="hw-plate-ok">{messages.resilience.plateHealthy}</span>
              <span className="hw-plate-wait">{messages.resilience.plateWarming}</span>
              <span className="hw-plate-bad">{messages.resilience.plateDegraded}</span>
            </span>
            <span className="hw-sweep" />
            {(removedIndices.length > 0 ? removedIndices : [-1]).map((idx) => (
              <svg
                key={idx}
                className="hw-crack"
                viewBox="0 0 24 40"
                preserveAspectRatio="none"
                style={
                  {
                    "--crack": `${idx < 0 ? 50 : ((idx + 0.5) / count) * 100}%`,
                  } as CSSProperties
                }
              >
                <path pathLength={1} d="M11 0 L14 12 L9 22 L13 31 L12 40" />
              </svg>
            ))}
          </div>

          <div className="hw-pillars">
            {supports.map((support, index) => {
              const isOut = validRemovedIds.includes(support.id);
              return (
                <span
                  key={support.id}
                  className="hw-pillar"
                  data-out={isOut ? "" : undefined}
                  data-pending={index >= placed ? "" : undefined}
                  data-hover={
                    pointerFine && support.id === hovered && !isOut
                      ? ""
                      : undefined
                  }
                >
                  <span className="hw-ghost" />
                  <span className="hw-pillar-body">
                    <span className="hw-pillar-index">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </span>
                  <span className="hw-impact" />
                </span>
              );
            })}
          </div>
          <span className="hw-floor" />
        </div>

        {/* Controls aligned beneath their respective columns */}
        <div
          role="group"
          data-desktop-only=""
          aria-labelledby={`${baseId}-controls`}
          className="hw-controls mt-4 grid min-w-0 gap-2"
        >
          <p id={`${baseId}-controls`} className="sr-only">
            Pull or restore a stack support layer
          </p>
          {supports.map((support, index) => {
            const isOut = validRemovedIds.includes(support.id);
            return (
              <button
                key={support.id}
                ref={(node) => {
                  if (node) controlRefs.current.set(support.id, node);
                  else controlRefs.current.delete(support.id);
                }}
                type="button"
                aria-pressed={isOut}
                data-pending={index >= placed ? "" : undefined}
                onClick={() => toggle(support.id)}
                onPointerEnter={(event) => {
                  if (pointerFine && event.pointerType === "mouse") {
                    setHovered(support.id);
                  }
                }}
                onPointerLeave={() => setHovered(null)}
                className="hw-control group/control"
              >
                <span className="flex min-w-0 items-center justify-between gap-2">
                  <span className="truncate text-[14.5px] font-semibold tracking-tight">
                    {support.label}
                  </span>
                  <span aria-hidden="true" className="hw-control-icon">
                    <svg viewBox="0 0 16 16" fill="none">
                      <path
                        d="M8 3v10M4 9l4 4 4-4"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                </span>
                <span className="mt-0.5 block truncate text-[12px] leading-snug text-muted-foreground">
                  {isOut
                    ? `${messages.resilience.restoreOnePrefix} ${support.label}`
                    : `${messages.hero.interactiveLayersSuffix.includes("লেয়ার") ? "লেয়ার" : "Layer"} 0${index + 1}`}
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-5 flex min-h-9 items-center justify-center" data-desktop-only="">
          <button
            type="button"
            onClick={restoreAll}
            tabIndex={broken ? 0 : -1}
            aria-hidden={!broken || undefined}
            className={cn(
              "hw-restore inline-flex h-9 items-center gap-2 rounded-sm border border-line-strong px-3.5 text-[12.5px] font-medium text-ink-soft pointer-fine:hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
              !broken && "pointer-events-none"
            )}
            data-on={broken ? "" : undefined}
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 16 16"
              fill="none"
              className="size-3.5"
            >
              <path
                d="M3.5 8a4.5 4.5 0 1 0 1.4-3.3M3.5 2.5v2.6h2.6"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            {removedIndices.length > 1
              ? `${messages.resilience.restoreAll} (${removedIndices.length})`
              : activeOut
                ? `${messages.resilience.restoreOnePrefix} ${locale === "bn" ? activeOut.label : activeOut.label.toLowerCase()}`
                : messages.resilience.restoreAll}
          </button>
        </div>
      </div>
    </Section>
  );
}
