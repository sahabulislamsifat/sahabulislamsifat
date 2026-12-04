"use client";

import { ArrowUpRight, GitBranch, GitCommitHorizontal, Star } from "lucide-react";
import { SpotlightCard } from "@/components/motion/home-motion";
import { useLocale } from "@/components/providers/locale-provider";
import { AnimatedNumber } from "@/components/ui/animated-number";
import { MonoLabel, TagList } from "@/components/ui/portfolio-primitives";
import type { GitHubPublicEventItem, GitHubSnapshot } from "@/lib/github";

function formatEventTime(iso: string, isBn: boolean): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return "";
  return new Intl.DateTimeFormat(isBn ? "bn-BD" : "en-US", {
    timeZone: "Asia/Dhaka",
    month: "short",
    day: "numeric",
  }).format(parsed);
}

function getEventVerb(
  type: GitHubPublicEventItem["type"],
  eventLabels: Record<string, string>
): string {
  return eventLabels[type] ?? eventLabels.Default ?? type;
}

function formatSnapshotTime(iso: string | null, isBn: boolean): string {
  if (!iso) return "";
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return "";
  return `${new Intl.DateTimeFormat(isBn ? "bn-BD" : "en-US", {
    timeZone: "Asia/Dhaka",
    dateStyle: "medium",
    timeStyle: "medium",
  }).format(parsed)} GMT+6`;
}

export function GitHubPulseCard({
  snapshot,
  showEvents = true,
  className,
}: {
  snapshot: GitHubSnapshot;
  showEvents?: boolean;
  className?: string;
}) {
  const { locale, messages } = useLocale();
  const isBn = locale === "bn";
  const hasSnapshot = snapshot.status !== "unavailable";
  const snapshotTime = formatSnapshotTime(snapshot.lastSyncedAt, isBn);
  const fallbackReason = snapshot.fallbackReason ?? "unavailable";

  return (
    <SpotlightCard as="section" className={className ?? "p-6"}>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3.5">
        <div className="flex items-center gap-2 text-primary-text">
          <GitBranch className="size-4" aria-hidden="true" />
          <MonoLabel tone="accent">{messages.github.pulseEyebrow}</MonoLabel>
        </div>
      </div>

      {hasSnapshot && snapshotTime ? (
        <div className="mt-2 text-right font-mono text-[10.5px] text-muted-foreground tabular-nums">
          {messages.github.lastSynced}: {snapshotTime}
        </div>
      ) : null}

      {snapshot.status === "cached_fallback" ? (
        <p className="mt-2 mb-0 text-xs text-muted-foreground">
          {messages.github.fallbackNotice.replace(
            "{reason}",
            messages.github.fallbackReasons[fallbackReason]
          )}
        </p>
      ) : null}

      <div className="mt-4 flex flex-wrap items-baseline justify-between gap-3">
        <h2 className="m-0 text-[16px] font-semibold tracking-[-0.015em] text-foreground">
          {messages.github.pulseTitle}
        </h2>
        <a
          href={snapshot.htmlUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 font-mono text-[11.5px] text-primary-text no-underline hover:underline"
        >
          <span>{messages.github.viewProfile}</span>
          <ArrowUpRight className="size-3.5" aria-hidden="true" />
        </a>
      </div>

      {hasSnapshot ? (
        <dl className="mt-4 grid grid-cols-3 gap-2.5">
          <div className="rounded-xs border border-line bg-surface-raised p-3">
            <dt className="font-mono text-[10px] uppercase tracking-[0.11em] text-muted-foreground">
              {messages.github.publicRepos}
            </dt>
            <dd
              data-numeric=""
              className="mt-1 font-mono text-lg font-semibold text-foreground tabular-nums"
            >
              <AnimatedNumber
                value={snapshot.publicRepos}
                locale={isBn ? "bn-BD" : "en-US"}
              />
            </dd>
          </div>
          <div className="rounded-xs border border-line bg-surface-raised p-3">
            <dt className="font-mono text-[10px] uppercase tracking-[0.11em] text-muted-foreground">
              {messages.github.followers}
            </dt>
            <dd
              data-numeric=""
              className="mt-1 font-mono text-lg font-semibold text-foreground tabular-nums"
            >
              <AnimatedNumber
                value={snapshot.followers}
                locale={isBn ? "bn-BD" : "en-US"}
              />
            </dd>
          </div>
          <div className="rounded-xs border border-line bg-surface-raised p-3">
            <dt className="font-mono text-[10px] uppercase tracking-[0.11em] text-muted-foreground">
              {messages.github.following}
            </dt>
            <dd
              data-numeric=""
              className="mt-1 font-mono text-lg font-semibold text-foreground tabular-nums"
            >
              <AnimatedNumber
                value={snapshot.following}
                locale={isBn ? "bn-BD" : "en-US"}
              />
            </dd>
          </div>
        </dl>
      ) : (
        <p className="mt-3 text-[13.5px] text-muted-foreground">
          {messages.github.noPublicEvents}
        </p>
      )}

      {snapshot.topLanguages.length > 0 ? (
        <div className="mt-4 space-y-2">
          <MonoLabel tone="muted">{messages.github.topLanguages}</MonoLabel>
          <TagList items={snapshot.topLanguages} />
        </div>
      ) : null}

      {showEvents && snapshot.recentEvents.length > 0 ? (
        <div className="mt-5 border-t border-line pt-4">
          <MonoLabel tone="muted">{messages.github.activityTitle}</MonoLabel>
          <ul className="m-0 mt-2.5 list-none space-y-2 p-0">
            {snapshot.recentEvents.slice(0, 4).map((ev) => (
              <li
                key={ev.id}
                className="flex items-center justify-between gap-3 text-[13px]"
              >
                <span className="inline-flex min-w-0 items-center gap-2 text-ink-soft">
                  <GitCommitHorizontal
                    className="size-3.5 shrink-0 text-primary-text"
                    aria-hidden="true"
                  />
                  <span className="truncate">
                    {getEventVerb(ev.type, messages.github.eventLabels)}{" "}
                    <a
                      href={ev.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-mono text-[12px] text-foreground no-underline hover:text-primary-text hover:underline"
                    >
                      {ev.repoName}
                    </a>
                  </span>
                </span>
                <span className="shrink-0 font-mono text-[10.5px] text-muted-foreground tabular-nums">
                  {formatEventTime(ev.createdAt, isBn)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <p className="mt-4 mb-0 flex items-center gap-1.5 font-mono text-[10.5px] text-muted-foreground">
        <Star className="size-3 text-primary-text" aria-hidden="true" />
        <span>{messages.github.privateProtectedNote}</span>
      </p>
    </SpotlightCard>
  );
}
