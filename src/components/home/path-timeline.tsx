"use client";

import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { useScroll } from "framer-motion";
import { useLocale } from "@/components/providers/locale-provider";
import {
  EmptyState,
  MonoLabel,
  Section,
  SectionHeading,
  StatusBadge,
  StatusDot,
  TagList,
  TraceLine,
} from "@/components/ui/portfolio-primitives";
import type { HomeExperience } from "@/lib/home-data";
import { pickLocalizedList, pickLocalizedText } from "@/lib/i18n/localize";
import type { SiteConfigPayload } from "@/lib/validations";
import { cn } from "@/lib/utils";
import { SmoothDetails } from "./smooth-details";

const MONTHS: Record<string, string> = {
  jan: "01",
  feb: "02",
  mar: "03",
  apr: "04",
  may: "05",
  jun: "06",
  jul: "07",
  aug: "08",
  sep: "09",
  oct: "10",
  nov: "11",
  dec: "12",
};

function dateTimeFromPeriod(period: string): string | undefined {
  const match = /\b([A-Za-z]{3})\s+(\d{4})\b/u.exec(period);
  if (match) {
    const month = MONTHS[match[1].toLowerCase()];
    if (month) return `${match[2]}-${month}`;
    return match[2];
  }
  const year = /\b(\d{4})\b/u.exec(period);
  return year?.[1];
}

function normalizeLayer(name: string): string {
  const lower = name.trim().toLowerCase();
  if (lower.includes("interface") || lower.includes("ui")) return "interface";
  if (lower.includes("motion") || lower.includes("3d")) return "motion";
  if (lower.includes("api") || lower.includes("payment")) return "api";
  if (lower.includes("access") || lower.includes("auth") || lower.includes("rbac"))
    return "access";
  if (lower.includes("data") || lower.includes("postgres") || lower.includes("prisma"))
    return "data";
  if (lower.includes("release") || lower.includes("infra") || lower.includes("vercel"))
    return "release";
  return lower;
}

function getTouchedIndices(
  exp: HomeExperience | undefined,
  stackLayers: SiteConfigPayload["stackLayers"]
): number[] {
  if (!exp) return [];
  const touchedSet = new Set(exp.layersTouched.map(normalizeLayer));
  const indices: number[] = [];
  stackLayers.forEach((layer, index) => {
    if (touchedSet.has(normalizeLayer(layer.title))) {
      indices.push(index);
    }
  });
  return indices;
}

function ChevronIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      aria-hidden="true"
      focusable="false"
      className={className}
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
  );
}

function CoreSample({
  stackLayers,
  litIndices,
  className,
}: {
  stackLayers: SiteConfigPayload["stackLayers"];
  litIndices: readonly number[];
  className?: string;
}) {
  const litSet = new Set(litIndices);
  const litNames = stackLayers
    .filter((_, idx) => litSet.has(idx))
    .map((layer) => layer.title);

  return (
    <span className={cn("inline-flex items-center gap-[3px]", className)}>
      {stackLayers.map((layer, index) => {
        const lit = litSet.has(index);
        return (
          <span
            key={layer.index}
            aria-hidden="true"
            className={cn(
              "h-3 w-[5px] rounded-xs transition-[background-color,opacity] duration-300",
              lit
                ? "bg-primary"
                : "bg-[color-mix(in_srgb,var(--theme-ink)_12%,transparent)]"
            )}
            style={{ opacity: lit ? 1 - index * 0.08 : 1 }}
          />
        );
      })}
      <span className="sr-only">
        Layers: {litNames.join(", ") || "none listed"}.
      </span>
    </span>
  );
}

function DepthGauge({
  role,
  stackLayers,
  litIndices,
}: {
  role?: HomeExperience;
  stackLayers: SiteConfigPayload["stackLayers"];
  litIndices: readonly number[];
}) {
  const { locale } = useLocale();
  const litSet = new Set(litIndices);
  const deepest =
    litIndices.length > 0 ? Math.max(...litIndices) : 0;
  const gap = 14 + litIndices.length * 3;
  const isOfficeFoundation =
    litIndices.length === 0 && role?.id === "exp-office-operations";

  return (
    <div className="mt-12 hidden lg:block" aria-hidden="true">
      <div className="depth-gauge">
        <div
          className="depth-gauge-stack"
          style={{ "--gap": `${gap}px` } as CSSProperties}
        >
          {stackLayers.map((layer, index) => {
            const lit = litSet.has(index);
            return (
              <div
                key={layer.index}
                className="depth-gauge-plane"
                data-lit={lit ? "" : undefined}
                style={{ "--i": index } as CSSProperties}
              >
                {index === 0 ? (
                  <span className="depth-gauge-window">
                    <i />
                    <i />
                    <i />
                  </span>
                ) : null}
                <span className="mono-label">
                  {pickLocalizedText(locale, layer.title, layer.titleBn)}
                </span>
              </div>
            );
          })}
          <div
            className="depth-gauge-probe"
            style={{ "--i": deepest } as CSSProperties}
          />
        </div>
      </div>

      <div className="mt-2 grid gap-1.5 border-t border-line pt-5">
        <p className="m-0 flex items-baseline justify-between gap-4 text-[15px] font-medium text-foreground">
          <span className="min-w-0 [overflow-wrap:anywhere]">
            {role
              ? pickLocalizedText(locale, role.role, role.roleBn).trim()
              : "—"}
          </span>
          <span className="mono-label text-right text-primary-text">
            {isOfficeFoundation
              ? locale === "bn"
                ? `০ / ${new Intl.NumberFormat("bn-BD").format(stackLayers.length)} লেয়ার · অফিস ও অপারেশনসের ভিত্তি`
                : `0 / ${stackLayers.length} LAYERS · OFFICE & OPERATIONS FOUNDATION`
              : `${litIndices.length} / ${stackLayers.length} ${locale === "bn" ? "লেয়ার" : "layers"}`}
          </span>
        </p>
        <p className="mono-label m-0 text-muted-foreground">
          {role && !isOfficeFoundation
            ? `${pickLocalizedText(locale, role.organization, role.organizationBn).trim()} · ${pickLocalizedText(locale, role.periodLabel, role.periodLabelBn).trim()}`
            : ""}
        </p>
      </div>
    </div>
  );
}

export function PathTimeline({
  experiences,
  stackLayers,
  className,
}: {
  experiences: HomeExperience[];
  stackLayers: SiteConfigPayload["stackLayers"];
  className?: string;
}) {
  const { locale, messages } = useLocale();
  const titleId = useId();
  const accordionId = useId();
  const railRef = useRef<HTMLDivElement>(null);
  const roleRefs = useRef(new Map<string, HTMLElement>());

  const defaultOpenId = experiences[0]?.id ?? "";
  const [activeId, setActiveId] = useState(defaultOpenId);
  const pinnedId = useRef<string | null>(defaultOpenId || null);
  const pressedId = useRef<string | null>(null);

  const active =
    experiences.find((item) => item.id === activeId) ?? experiences[0];
  const activeLitIndices = getTouchedIndices(active, stackLayers);

  const { scrollYProgress } = useScroll({
    target: railRef,
    offset: ["start 72%", "end 60%"],
  });

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const id = (entry.target as HTMLElement).dataset.roleId;
          if (id && !pinnedId.current) {
            setActiveId(id);
          }
        }
      },
      { rootMargin: "-35% 0px -45% 0px" }
    );

    for (const element of roleRefs.current.values()) {
      observer.observe(element);
    }
    return () => observer.disconnect();
  }, [experiences.length]);

  return (
    <Section
      className={cn("min-w-0", className)}
      tabIndex={-1}
      aria-labelledby={titleId}
    >
      <div className="grid min-w-0 gap-x-[clamp(40px,6vw,96px)] lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className="min-w-0 lg:h-full">
          <div className="lg:sticky lg:top-[calc(var(--dock-space-top)+40px)]">
            <SectionHeading
              id={titleId}
              index="04"
              eyebrow={messages.trajectory.eyebrow}
              title={messages.trajectory.title}
              description={messages.trajectory.description}
              className="lg:mb-0"
            />
            <DepthGauge
              role={active}
              stackLayers={stackLayers}
              litIndices={activeLitIndices}
            />
          </div>
        </div>

        {experiences.length > 0 ? (
          <div ref={railRef} className="relative min-w-0">
            <TraceLine
              progress={scrollYProgress}
              className="absolute top-3 bottom-6 left-0 h-auto"
            />
            <ol className="m-0 grid min-w-0 list-none gap-[clamp(40px,5vw,60px)] p-0">
              {experiences.map((exp, index) => {
                const litIndices = getTouchedIndices(exp, stackLayers);
                const litNames = stackLayers
                  .filter((_, idx) => litIndices.includes(idx))
                  .map((layer) =>
                    pickLocalizedText(locale, layer.title, layer.titleBn)
                  );
                const isDefaultOpen = index === 0;
                const displayOrg = pickLocalizedText(
                  locale,
                  exp.organization,
                  exp.organizationBn
                ).trim();
                const displayRole = pickLocalizedText(
                  locale,
                  exp.role,
                  exp.roleBn
                ).trim();
                const displayPeriod = pickLocalizedText(
                  locale,
                  exp.periodLabel,
                  exp.periodLabelBn
                ).trim();
                const displayLocation = exp.location
                  ? pickLocalizedText(locale, exp.location, exp.locationBn)
                  : null;
                const displaySummary = pickLocalizedText(
                  locale,
                  exp.summary,
                  exp.summaryBn
                ).trim();
                const displayHighlights = pickLocalizedList(
                  locale,
                  exp.highlights,
                  exp.highlightsBn
                );

                return (
                  <li
                    key={exp.id}
                    className="relative min-w-0 pl-10 sm:pl-12"
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        "absolute top-[0.55rem] left-0 grid size-3 place-items-center rounded-xs bg-paper shadow-[0_0_0_1.5px_var(--theme-line-strong)]",
                        exp.isCurrent &&
                          "shadow-[0_0_0_1.5px_var(--theme-accent-line),0_0_0_6px_color-mix(in_srgb,var(--theme-accent)_12%,transparent)]"
                      )}
                    >
                      <span
                        className={cn(
                          "size-1.5 rounded-full",
                          exp.isCurrent ? "bg-primary" : "bg-line-strong"
                        )}
                      />
                    </span>

                    <div className="flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-1.5">
                      <h3 className="m-0 text-headline [overflow-wrap:anywhere]">
                        {displayOrg}
                      </h3>
                      {exp.isCurrent ? (
                        <StatusBadge tone="accent">
                          {messages.trajectory.activeBadge}
                        </StatusBadge>
                      ) : null}
                    </div>

                    <MonoLabel className="mt-2 block">
                      <time
                        className="inline-block max-w-full"
                        dateTime={dateTimeFromPeriod(exp.periodLabel)}
                      >
                        {displayPeriod}
                      </time>
                      {displayLocation ? (
                        <span>
                          {" · "}
                          {displayLocation}
                        </span>
                      ) : null}
                    </MonoLabel>

                    <div
                      data-role-id={exp.id}
                      data-interactive-surface=""
                      data-reveal=""
                      ref={(element) => {
                        if (element) roleRefs.current.set(exp.id, element);
                        else roleRefs.current.delete(exp.id);
                      }}
                      className="relative mt-5 min-w-0"
                      onPointerEnter={() => setActiveId(exp.id)}
                      onClickCapture={(event) => {
                        if ((event.target as HTMLElement).closest("summary")) {
                          pressedId.current = exp.id;
                        }
                      }}
                      onFocus={(event) => {
                        if ((event.target as HTMLElement).closest("summary")) {
                          setActiveId(exp.id);
                        }
                      }}
                    >
                      <div className="mb-3 flex min-w-0 items-center gap-3 lg:hidden">
                        <div
                          role="img"
                          aria-label={
                            locale === "bn"
                              ? `${new Intl.NumberFormat("bn-BD").format(litIndices.length)} / ${new Intl.NumberFormat("bn-BD").format(stackLayers.length)} স্তর সক্রিয়`
                              : `${litIndices.length} of ${stackLayers.length} layers active`
                          }
                          className="flex min-w-0 flex-1 items-center gap-1"
                        >
                          {stackLayers.map((layer, layerIndex) => (
                            <span
                              key={layer.index}
                              className={cn(
                                "h-1.5 min-w-0 flex-1 rounded-xs",
                                litIndices.includes(layerIndex)
                                  ? "bg-primary-line"
                                  : "bg-line"
                              )}
                            />
                          ))}
                        </div>
                        <span className="mono-label shrink-0 text-muted-foreground">
                          {new Intl.NumberFormat(locale === "bn" ? "bn-BD" : "en-US").format(litIndices.length)} / {new Intl.NumberFormat(locale === "bn" ? "bn-BD" : "en-US").format(stackLayers.length)}
                        </span>
                      </div>
                      <SmoothDetails
                        group={accordionId}
                        defaultOpen={isDefaultOpen}
                        onOpenChange={(open) => {
                          if (open && pressedId.current === exp.id) {
                            pinnedId.current = exp.id;
                            setActiveId(exp.id);
                          } else if (!open && pinnedId.current === exp.id) {
                            pinnedId.current = null;
                          }
                          if (pressedId.current === exp.id) {
                            pressedId.current = null;
                          }
                        }}
                        className="group/role min-w-0 rounded-sm transition-[background-color,box-shadow] duration-300 ease-trace open:bg-surface-solid open:shadow-raised"
                        summaryClassName="relative flex min-h-14 cursor-pointer items-center gap-x-4 gap-y-1 rounded-sm px-4 py-3 select-none transition-[background-color,scale] duration-200 ease-trace active:scale-[0.99] pointer-fine:hover:bg-[color-mix(in_srgb,var(--theme-ink)_4%,transparent)] group-open/role:pointer-fine:hover:bg-transparent sm:px-5"
                        summary={
                          <>
                            <span
                              aria-hidden="true"
                              className="absolute top-1/2 left-[-2.5rem] grid size-3 -translate-y-1/2 place-items-center sm:left-[-3rem]"
                            >
                              {exp.isCurrent ? (
                                <StatusDot tone="success" />
                              ) : (
                                <span className="size-2 rounded-full bg-paper shadow-[inset_0_0_0_1.5px_var(--theme-line-strong)] transition-[background-color,box-shadow] duration-300 group-open/role:bg-primary group-open/role:shadow-[0_0_0_3px_color-mix(in_srgb,var(--theme-accent)_16%,transparent)]" />
                              )}
                            </span>

                            <span className="grid min-w-0 flex-1 gap-1 md:flex md:items-baseline md:justify-between md:gap-4">
                              <span className="min-w-0 text-[1.0625rem] leading-snug font-medium tracking-[-0.012em] text-foreground [overflow-wrap:anywhere]">
                                {displayRole}
                              </span>
                              <span className="flex shrink-0 items-center gap-3">
                                <CoreSample
                                  stackLayers={stackLayers}
                                  litIndices={litIndices}
                                />
                                <MonoLabel className="tabular-nums whitespace-nowrap md:min-w-[20ch] md:text-right">
                                  <time dateTime={dateTimeFromPeriod(exp.periodLabel)}>
                                    {displayPeriod}
                                  </time>
                                </MonoLabel>
                              </span>
                            </span>

                            <span className="grid size-8 shrink-0 place-items-center rounded-sm text-muted-foreground transition-[rotate,background-color] duration-300 ease-trace group-open/role:rotate-180 group-open/role:bg-[color-mix(in_srgb,var(--theme-ink)_6%,transparent)]">
                              <ChevronIcon className="size-4" />
                            </span>
                          </>
                        }
                      >
                        <div className="min-w-0 px-4 pb-6 sm:px-5">
                          {litNames.length > 0 ? (
                            <p className="mono-label m-0 mb-3 pt-2 text-muted-foreground [overflow-wrap:anywhere]">
                              {messages.trajectory.layersTouched} ·{" "}
                              {litNames.join(" · ")}
                            </p>
                          ) : null}

                          {displaySummary ? (
                            <p className="m-0 max-w-[60ch] text-body text-ink-soft">
                              {displaySummary}
                            </p>
                          ) : null}

                          {displayHighlights.length > 0 ? (
                            <ul className="m-0 mt-4 grid list-none gap-2.5 p-0">
                              {displayHighlights.map((highlight) => (
                                <li
                                  key={highlight}
                                  className="relative max-w-[62ch] pl-5 text-[15.5px] leading-[1.55] text-muted-foreground [overflow-wrap:anywhere] before:absolute before:top-[0.72em] before:left-0 before:h-px before:w-2.5 before:bg-line-strong"
                                >
                                  {highlight}
                                </li>
                              ))}
                            </ul>
                          ) : null}

                          {exp.techStack.length > 0 ? (
                            <TagList className="mt-5" items={exp.techStack} />
                          ) : null}
                        </div>
                      </SmoothDetails>
                    </div>
                  </li>
                );
              })}
            </ol>

            <p className="mono-label mt-10 mb-0 flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2 pl-10 text-muted-foreground sm:pl-12">
              <span aria-hidden="true">
                <CoreSample
                  stackLayers={stackLayers}
                  litIndices={stackLayers.map((_, index) => index)}
                />
              </span>
              <span className="min-w-0">
                {locale === "bn" ? "শুরু থেকে শেষ:" : "Front to back:"}{" "}
                {stackLayers
                  .map((layer) =>
                    pickLocalizedText(locale, layer.title, layer.titleBn)
                  )
                  .join(" → ")}
              </span>
            </p>
          </div>
        ) : (
          <EmptyState
            title="Experience is being updated."
            description="Career history will reappear here once the current roles are published."
          />
        )}
      </div>
    </Section>
  );
}
