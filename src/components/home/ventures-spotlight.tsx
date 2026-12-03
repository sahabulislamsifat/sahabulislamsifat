"use client";

import Link from "next/link";
import { ArrowRight, ArrowUpRight, Layers, Terminal } from "lucide-react";
import { useHydratedLocale } from "@/components/providers/locale-provider";
import { buttonVariants } from "@/components/ui/button";
import { ArchitecturalCorners, MonoLabel } from "@/components/ui/portfolio-primitives";
import { pickLocalizedText } from "@/lib/i18n/localize";
import type { SiteConfigPayload } from "@/lib/validations";
import { cn } from "@/lib/utils";

type VentureEmblem = SiteConfigPayload["ventures"][number]["emblem"];

function FlyWithSafetyEmblem() {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
      className="size-9 shrink-0 text-primary-text"
    >
      <rect
        x="1"
        y="1"
        width="34"
        height="34"
        rx="3"
        className="fill-accent-soft stroke-primary-line/40"
        strokeWidth="1"
      />
      <path
        d="M18 7.5 27 11.2v6.1c0 5.6-3.7 9.8-9 11.4-5.3-1.6-9-5.8-9-11.4v-6.1L18 7.5Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="m13 18.6 3.5-2.1 5.8-3.8-2.2 6.1 2.7 1.4-2.2 1.8-2.9-1.1-2.5 2.1.4-2.8-2.6-1.6Z"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function DeSitudioEmblem() {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
      className="size-9 shrink-0 text-primary-text"
    >
      <rect
        x="1"
        y="1"
        width="34"
        height="34"
        rx="3"
        className="fill-accent-soft stroke-primary-line/40"
        strokeWidth="1"
      />
      <path
        d="M18 7.5 27 12.7v10.6L18 28.5 9 23.3V12.7L18 7.5Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M9 12.7 18 18m9-5.3L18 18m0 10.5V18"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
      />
    </svg>
  );
}

function IndependentPracticeEmblem() {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
      className="size-9 shrink-0 text-primary-text"
    >
      <rect
        x="1"
        y="1"
        width="34"
        height="34"
        rx="3"
        className="fill-accent-soft stroke-primary-line/40"
        strokeWidth="1"
      />
      <circle
        cx="18"
        cy="18"
        r="8.5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeDasharray="2.5 2.5"
      />
      <path
        d="M13.5 14.8 10.2 18l3.3 3.2m9-6.4 3.3 3.2-3.3 3.2m-3.4-7.4-2.2 8.4"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function VentureEmblemIcon({ emblem }: { emblem: VentureEmblem }) {
  switch (emblem) {
    case "travel":
      return <FlyWithSafetyEmblem />;
    case "agency":
      return <DeSitudioEmblem />;
    case "product":
      return (
        <span className="grid size-9 shrink-0 place-items-center rounded-sm border border-primary-line/40 bg-accent-soft text-primary-text">
          <Layers className="size-4" aria-hidden="true" />
        </span>
      );
    case "software":
      return (
        <span className="grid size-9 shrink-0 place-items-center rounded-sm border border-primary-line/40 bg-accent-soft text-primary-text">
          <Terminal className="size-4" aria-hidden="true" />
        </span>
      );
    case "independent":
    default:
      return <IndependentPracticeEmblem />;
  }
}

export function VenturesSpotlight({
  ventures,
}: {
  ventures: SiteConfigPayload["ventures"];
}) {
  const { locale, messages } = useHydratedLocale();
  const ordered = [...ventures].sort((a, b) => a.sortOrder - b.sortOrder);

  return (
    <div
      data-reveal-stagger=""
      className={cn(
        "grid min-w-0 grid-cols-1 gap-3 sm:gap-4",
        ordered.length >= 3 ? "lg:grid-cols-3" : "lg:grid-cols-2"
      )}
    >
      {ordered.map((card) => {
        const displayName = pickLocalizedText(locale, card.name, card.nameBn);
        const displayRole = pickLocalizedText(locale, card.role, card.roleBn);
        const displayPeriod = pickLocalizedText(
          locale,
          card.period,
          card.periodBn
        );
        const displaySummary = pickLocalizedText(
          locale,
          card.summary,
          card.summaryBn
        );
        const displayUrlLabel = pickLocalizedText(
          locale,
          card.urlLabel,
          card.urlLabelBn
        );

        return (
          <article
            key={card.id}
            data-interactive-surface=""
            data-reveal=""
            className="group/venture relative flex min-w-0 flex-col justify-between overflow-hidden rounded-sm border border-line bg-surface-solid p-5 shadow-raised transition-colors duration-200 hover:border-line-strong sm:p-6"
          >
            <ArchitecturalCorners />

            <div>
              <div className="flex items-start justify-between gap-3">
                <span className="block transition-transform duration-300 motion-safe:group-hover/venture:-translate-y-0.5">
                  <VentureEmblemIcon emblem={card.emblem} />
                </span>
                <MonoLabel tone="accent" className="text-right text-[10px]">
                  {displayPeriod}
                </MonoLabel>
              </div>

              <h3 className="mt-4 text-[1.15rem] font-[620] tracking-[-0.025em] text-foreground">
                {displayName}
              </h3>
              <p className="mt-0.5 font-mono text-[11px] text-primary-text">
                {displayRole}
              </p>

              <p className="mt-3 text-[13.5px] leading-[1.6] text-ink-soft">
                {displaySummary}
              </p>

              <div className="mt-4 flex flex-wrap gap-1.5">
                {card.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-xs border border-line bg-surface-raised px-2 py-0.5 font-mono text-[10px] text-ink-soft"
                  >
                    {locale === "bn" && tag === "Independent systems" ? "স্বতন্ত্র সিস্টেম নির্মাণ" : tag}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between gap-2 border-t border-line pt-4">
              {card.url ? (
                <a
                  href={card.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(
                    buttonVariants({ variant: "outline", size: "default" }),
                    "w-full justify-between no-underline"
                  )}
                >
                  <span className="truncate font-mono text-[11.5px]">
                    {displayUrlLabel}
                  </span>
                  <ArrowUpRight className="size-3.5 shrink-0" aria-hidden="true" />
                </a>
              ) : (
                <Link
                  href="/now"
                  className={cn(
                    buttonVariants({ variant: "outline", size: "default" }),
                    "w-full justify-between no-underline"
                  )}
                >
                  <span className="truncate font-mono text-[11.5px]">
                    {locale === "bn"
                      ? card.urlLabelBn?.trim() || messages.ventures.exploreNow
                      : card.urlLabel}
                  </span>
                  <ArrowRight className="size-3.5 shrink-0" aria-hidden="true" />
                </Link>
              )}
            </div>
          </article>
        );
      })}
    </div>
  );
}
