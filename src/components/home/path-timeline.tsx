"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { HomeExperience } from "@/lib/home-data";
import { SPRING_PHYSICS } from "@/lib/motion";
import type { SiteConfigPayload } from "@/lib/validations";
import { cn } from "@/lib/utils";

interface PathTimelineProps {
  experiences: HomeExperience[];
  stackLayers: SiteConfigPayload["stackLayers"];
}

export function PathTimeline({ experiences, stackLayers }: PathTimelineProps) {
  const [expandedIndex, setExpandedIndex] = React.useState(0);
  const activeRole = experiences[expandedIndex] ?? experiences[0];
  const touchedSet = React.useMemo(
    () => new Set((activeRole?.layersTouched ?? []).map((l) => l.toLowerCase())),
    [activeRole]
  );

  const activeLayerCount = stackLayers.filter((layer) =>
    touchedSet.has(layer.title.toLowerCase())
  ).length;

  return (
    <section
      aria-labelledby="path-heading"
      className="border-t border-border-subtle py-20 lg:py-28"
    >
      <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
        {/* Left Sticky Column */}
        <div className="space-y-6 lg:sticky lg:top-28 lg:col-span-5">
          <div className="space-y-2">
            <p className="font-mono text-[11px] tracking-[0.14em] text-text-muted uppercase">
              03 · PATH
            </p>
            <h2
              id="path-heading"
              className="text-[clamp(2rem,3.6vw,3.25rem)] leading-[1.08] font-bold tracking-[-0.035em] text-text-primary"
            >
              From frontend to full stack.
            </h2>
            <p className="max-w-[42ch] pt-1 text-sm leading-relaxed text-text-secondary">
              Open a role to see what I built and the layers I owned.
            </p>
          </div>

          {/* Compact 6-Layer Stack Indicator */}
          <div className="rounded-sm border border-border-subtle bg-surface p-4 shadow-card">
            <div className="mb-3 flex items-center justify-between gap-2">
              <span className="font-mono text-[10px] tracking-[0.14em] text-text-muted uppercase">
                Layers Owned
              </span>
              <span className="font-mono text-xs font-medium text-accent tabular-nums">
                {activeLayerCount}/{stackLayers.length} LAYERS
              </span>
            </div>

            <div className="space-y-1.5">
              {stackLayers.map((layer) => {
                const isTouched = touchedSet.has(layer.title.toLowerCase());
                return (
                  <div
                    key={layer.index}
                    className={cn(
                      "flex items-center justify-between rounded-sm border px-3 py-1.5 font-mono text-xs transition-colors",
                      isTouched
                        ? "border-accent/50 bg-accent-soft text-text-primary"
                        : "border-border-subtle bg-subtle/60 text-text-muted"
                    )}
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-accent tabular-nums">
                        {layer.index}
                      </span>
                      <span>{layer.title}</span>
                    </div>
                    <span
                      aria-hidden="true"
                      className={cn(
                        "size-1.5 rounded-full",
                        isTouched ? "bg-accent" : "bg-border-strong"
                      )}
                    />
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Expandable Vertical Rail */}
        <div className="border-l border-border-subtle pl-5 sm:pl-7 lg:col-span-7">
          <div className="space-y-4">
            {experiences.map((exp, index) => {
              const isExpanded = index === expandedIndex;

              return (
                <article
                  key={exp.id}
                  className={cn(
                    "relative rounded-sm border transition-colors",
                    isExpanded
                      ? "border-border-strong bg-surface shadow-card"
                      : "border-border-subtle bg-surface/60 hover:border-border-strong"
                  )}
                >
                  {/* Timeline Node Dot */}
                  <span
                    aria-hidden="true"
                    className={cn(
                      "absolute top-6 -left-[25px] size-2.5 rounded-full border border-canvas sm:-left-[33px]",
                      isExpanded ? "bg-accent" : "bg-border-strong"
                    )}
                  />

                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    onClick={() => setExpandedIndex(index)}
                    className="flex w-full items-start justify-between gap-4 p-5 text-left outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-medium text-accent tabular-nums">
                          {exp.periodLabel}
                        </span>
                        {exp.isCurrent && (
                          <Badge variant="status" className="font-mono text-[10px]">
                            <span
                              aria-hidden="true"
                              className="size-1.5 rounded-full bg-emerald-500"
                            />
                            <span>Present</span>
                          </Badge>
                        )}
                      </div>
                      <h3 className="text-lg font-semibold tracking-tight text-text-primary">
                        {exp.organization}
                      </h3>
                      <p className="text-xs font-medium text-text-secondary">
                        {exp.role}
                      </p>
                    </div>

                    <ChevronDown
                      className={cn(
                        "mt-1 size-4 shrink-0 text-text-muted transition-transform duration-200",
                        isExpanded && "rotate-180 text-accent"
                      )}
                    />
                  </button>

                  <AnimatePresence initial={false}>
                    {isExpanded && (
                      <motion.div
                        key="content"
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={SPRING_PHYSICS}
                        className="border-t border-border-subtle px-5 pt-4 pb-5"
                      >
                        <p className="text-sm leading-relaxed text-text-secondary">
                          {exp.summary}
                        </p>

                        <ul className="mt-4 space-y-2 text-xs leading-relaxed text-text-secondary">
                          {exp.highlights.map((bullet) => (
                            <li key={bullet} className="flex items-start gap-2">
                              <span
                                aria-hidden="true"
                                className="mt-1.5 size-1 shrink-0 rounded-full bg-accent"
                              />
                              <span>{bullet}</span>
                            </li>
                          ))}
                        </ul>

                        <div className="mt-4 flex flex-wrap gap-1.5">
                          {exp.techStack.map((tech) => (
                            <Badge
                              key={tech}
                              variant="secondary"
                              className="rounded-sm font-mono text-[10px]"
                            >
                              {tech}
                            </Badge>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
