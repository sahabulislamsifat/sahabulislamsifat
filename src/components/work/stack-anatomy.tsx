"use client";

import * as React from "react";
import { Layers } from "lucide-react";
import { TechBrandIcon } from "@/components/chrome/chrome-icons";
import { LayerMini } from "@/components/home/layer-minis";
import {
  MINI_ANIMATION_CSS,
  resolveLayerVisualId,
} from "@/components/home/stack-trace-data";
import { SpotlightCard } from "@/components/motion/home-motion";
import { useLocale } from "@/components/providers/locale-provider";
import {
  MonoLabel,
  StatusBadge,
} from "@/components/ui/portfolio-primitives";
import { ARCHITECTURE_LAYERS } from "@/lib/project-meta";
import { cn } from "@/lib/utils";

interface StackAnatomyProps {
  projectTitle: string;
  layersTouched: string[];
  techStack: string[];
}

const LAYER_META: Record<
  (typeof ARCHITECTURE_LAYERS)[number],
  {
    labelBn: string;
    subtitle: string;
    subtitleBn: string;
    keywords: string[];
  }
> = {
  Interface: {
    labelBn: "ইন্টারফেস",
    subtitle: "Design system tokens, routing boundaries, and responsive UI.",
    subtitleBn: "ডিজাইন সিস্টেম টোকেন, রাউটিং সীমা এবং রেসপনসিভ UI।",
    keywords: [
      "next",
      "react",
      "typescript",
      "tailwind",
      "shadcn",
      "css",
      "html",
    ],
  },
  "Motion & 3D": {
    labelBn: "মোশন ও 3D",
    subtitle: "GPU-composited transitions, scroll choreography, and WebGL scenes.",
    subtitleBn: "GPU-কম্পোজিটেড ট্রানজিশন, স্ক্রল কোরিওগ্রাফি ও WebGL সিন।",
    keywords: ["three", "fiber", "drei", "gsap", "framer", "motion", "gltf", "webgl"],
  },
  API: {
    labelBn: "এপিআই",
    subtitle: "Request validation, Express/Route handlers, and webhooks.",
    subtitleBn: "রিকোয়েস্ট ভ্যালিডেশন, রাউট হ্যান্ডলার এবং ওয়েবহুক ভেরিফিকেশন।",
    keywords: ["node", "express", "rest", "api", "zod", "sslcommerz", "stripe", "webhook"],
  },
  Access: {
    labelBn: "অ্যাক্সেস",
    subtitle: "Session boundaries, OAuth providers, RBAC roles, and MFA gates.",
    subtitleBn: "সেশন সীমা, OAuth প্রোভাইডার, RBAC রোল ও MFA নিরাপত্তা।",
    keywords: ["auth", "oauth", "rbac", "totp", "mfa", "session", "jwt", "security"],
  },
  Data: {
    labelBn: "ডেটা",
    subtitle: "Relational schema constraints, migrations, and query persistence.",
    subtitleBn: "রিলেশনাল স্কিমা সীমাবদ্ধতা, মাইগ্রেশন এবং ডেটা পার্সিস্টেন্স।",
    keywords: ["prisma", "postgres", "postgresql", "mongodb", "sql", "database"],
  },
  Release: {
    labelBn: "রিলিজ",
    subtitle: "Edge deployment, cache revalidation, and media pipeline delivery.",
    subtitleBn: "এজ ডিপ্লয়মেন্ট, ক্যাশ রিভ্যালিডেশন এবং মিডিয়া ডেলিভারি পাইপলাইন।",
    keywords: ["vercel", "netlify", "cloudflare", "r2", "isr", "edge", "cdn", "git"],
  },
};

export function StackAnatomy({
  projectTitle,
  layersTouched,
  techStack,
}: StackAnatomyProps) {
  const { locale, messages } = useLocale();
  const isBn = locale === "bn";
  const normalizedTouched = React.useMemo(
    () => new Set(layersTouched.map((item) => item.trim().toLowerCase())),
    [layersTouched]
  );

  const firstTouchedIndex = React.useMemo(() => {
    const idx = ARCHITECTURE_LAYERS.findIndex((layer) =>
      normalizedTouched.has(layer.toLowerCase())
    );
    return idx >= 0 ? idx : 0;
  }, [normalizedTouched]);

  const anatomyId = React.useId();
  const [manualIndex, setManualIndex] = React.useState<number | null>(null);
  const selectedIndex = manualIndex ?? firstTouchedIndex;

  const activeLayer =
    ARCHITECTURE_LAYERS[selectedIndex] ?? ARCHITECTURE_LAYERS[0];
  const activeVisualId = resolveLayerVisualId(activeLayer, selectedIndex);
  const activeIsTouched = normalizedTouched.has(activeLayer.toLowerCase());
  const meta = LAYER_META[activeLayer];

  const matchingTech = React.useMemo(
    () =>
      techStack.filter((tech) => {
        const lower = tech.toLowerCase();
        return meta.keywords.some((kw) => lower.includes(kw));
      }),
    [meta.keywords, techStack]
  );

  const touchedCount = ARCHITECTURE_LAYERS.filter((layer) =>
    normalizedTouched.has(layer.toLowerCase())
  ).length;

  return (
    <section
      aria-labelledby="stack-anatomy-heading"
      data-interactive-surface=""
      data-reveal=""
      className="space-y-4"
      data-slot="stack-anatomy"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Layers className="size-4 text-primary-text" aria-hidden="true" />
          <h2
            id="stack-anatomy-heading"
            className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground"
          >
            {messages.workPage.stackAnatomyHeading}
          </h2>
        </div>

        <MonoLabel tone="accent" data-numeric="">
          {String(touchedCount).padStart(2, "0")} / 06{" "}
          {messages.workPage.stackAnatomyLayersActive}
        </MonoLabel>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,260px)_minmax(0,1fr)]">
        {/* Layer selector plates */}
        <div
          role="tablist"
          aria-label={
            isBn
              ? `${projectTitle}-এর আর্কিটেকচার স্তরগুলো দেখুন`
              : `Inspect architecture layers of ${projectTitle}`
          }
          className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-1"
        >
          {ARCHITECTURE_LAYERS.map((layer, index) => {
            const isTouched = normalizedTouched.has(layer.toLowerCase());
            const isSelected = index === selectedIndex;
            const layerLabel = isBn ? LAYER_META[layer].labelBn : layer;

            return (
              <button
                key={layer}
                id={`${anatomyId}-tab-${index}`}
                type="button"
                role="tab"
                aria-selected={isSelected}
                aria-controls={`${anatomyId}-panel`}
                onClick={() => setManualIndex(index)}
                className={cn(
                  "flex items-center justify-between gap-3 rounded-sm border px-3.5 py-2.5 text-left transition-all duration-200 ease-trace",
                  isSelected
                    ? "border-primary-text/45 bg-surface-solid shadow-raised"
                    : isTouched
                      ? "border-line bg-surface-raised/60 hover:border-line-strong hover:bg-surface-solid"
                      : "border-dashed border-line bg-transparent hover:border-line-strong hover:bg-surface-raised/60"
                )}
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <span
                    className={cn(
                      "font-mono text-[10.5px] tabular-nums",
                      isSelected ? "text-primary-text" : "text-muted-foreground"
                    )}
                  >
                    0{index + 1}
                  </span>
                  <span
                    className={cn(
                      "truncate text-[13.5px] font-medium",
                      isTouched || isSelected
                        ? "text-foreground"
                        : "text-muted-foreground"
                    )}
                  >
                    {layerLabel}
                  </span>
                </div>

                <span
                  aria-label={
                    isTouched
                      ? isBn
                        ? "স্তর যুক্ত আছে"
                        : "Layer included"
                      : isBn
                        ? "স্তর যুক্ত নয়"
                        : "Layer bypassed"
                  }
                  className={cn(
                    "size-2 shrink-0 rounded-full",
                    isTouched
                      ? "bg-primary shadow-[0_0_8px_var(--theme-accent)]"
                      : "border border-line-strong bg-transparent"
                  )}
                />
              </button>
            );
          })}
        </div>

        {/* Active Plane Visual & Verified Tech Breakdown */}
        <SpotlightCard
          id={`${anatomyId}-panel`}
          role="tabpanel"
          aria-labelledby={`${anatomyId}-tab-${selectedIndex}`}
          className="flex flex-col justify-between p-5 sm:p-6"
        >
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <MonoLabel tone="accent" data-numeric="">
                {isBn ? "স্তর" : "Layer"} 0{selectedIndex + 1} ·{" "}
                {isBn ? meta.labelBn : activeLayer}
              </MonoLabel>
              <StatusBadge tone={activeIsTouched ? "accent" : "neutral"}>
                {activeIsTouched
                  ? isBn
                    ? "সক্রিয় স্তর"
                    : "Active in build"
                  : isBn
                    ? "প্রাথমিক নয়"
                    : "Not primary"}
              </StatusBadge>
            </div>

            <div
              data-active=""
              className="mi-stage flex h-32 items-center justify-center overflow-hidden rounded-sm border border-line bg-surface-raised p-4"
            >
              <style dangerouslySetInnerHTML={{ __html: MINI_ANIMATION_CSS }} />
              <svg
                viewBox="0 0 100 100"
                aria-hidden="true"
                focusable="false"
                className="size-24 text-foreground"
              >
                <LayerMini id={activeVisualId} />
              </svg>
            </div>

            <div>
              <p className="text-[14px] leading-[1.6] text-ink-soft">
                {isBn ? meta.subtitleBn : meta.subtitle}
              </p>
            </div>
          </div>

          <div className="mt-4 border-t border-line pt-4">
            {activeIsTouched ? (
              matchingTech.length > 0 ? (
                <div className="space-y-2">
                  <MonoLabel tone="muted">
                    {isBn ? "ব্যবহৃত প্রযুক্তি" : "Verified technologies"}
                  </MonoLabel>
                  <div className="flex flex-wrap gap-1.5">
                    {matchingTech.map((tool) => (
                      <span
                        key={tool}
                        className="inline-flex items-center gap-1.5 rounded-xs border border-line bg-surface-raised px-2 py-1 font-mono text-[10.5px] text-foreground"
                      >
                        <TechBrandIcon name={tool} size={12} />
                        {tool}
                      </span>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="font-mono text-[11px] text-muted-foreground">
                  {isBn
                    ? `${projectTitle} এই ${meta.labelBn} স্তরের পূর্ণ ব্যবহার নিশ্চিত করেছে।`
                    : `${projectTitle} spans the ${activeLayer} boundary end-to-end.`}
                </p>
              )
            ) : (
              <p className="font-mono text-[11px] text-muted-foreground">
                {isBn
                  ? `${projectTitle}-এর মূল কাঠামোর আওতায় এই স্তর অন্তর্ভুক্ত ছিল না।`
                  : `Scoped outside the primary requirements of ${projectTitle}.`}
              </p>
            )}
          </div>
        </SpotlightCard>
      </div>
    </section>
  );
}
