"use client";

import * as React from "react";
import Link from "next/link";
import { Check, Copy } from "lucide-react";
import { Monogram } from "@/components/chrome/chrome-icons";
import { DeferredHeroStack } from "@/components/home/deferred-hero-stack";
import {
  groupShortWords,
  HERO_CSS,
  splitHeadline,
  useHeroScroll,
} from "@/components/home/stack-trace-data";
import { Magnetic } from "@/components/motion/home-motion";
import { useHydratedLocale } from "@/components/providers/locale-provider";
import { Button, buttonVariants } from "@/components/ui/button";
import { MonoLabel, StatusDot } from "@/components/ui/portfolio-primitives";
import { pickLocalizedText } from "@/lib/i18n/localize";
import type { SiteConfigPayload } from "@/lib/validations";
import { cn } from "@/lib/utils";

const WORD_START_MS = 160;
const WORD_STEP_MS = 60;
interface HeroSectionProps {
  siteConfig: SiteConfigPayload;
}

function Headline({ title }: { title: string }) {
  const { lead, accent } = splitHeadline(title);

  const word = (text: string, index: number, accented: boolean) => (
    <span
      key={`${text}-${index}`}
      className={cn(
        "hero-word",
        accented && "text-accent-gradient pr-[0.04em] pb-[0.06em]"
      )}
      style={{ "--w": index } as React.CSSProperties}
    >
      {text}
    </span>
  );

  const join = (words: string[], offset: number, accented: boolean) =>
    groupShortWords(words).flatMap((group, groupIndex) => [
      groupIndex > 0 ? " " : null,
      <span key={`group-${offset + group.start}`} className="hero-group">
        {group.words.flatMap((text, index) => [
          index > 0 ? " " : null,
          word(text, offset + group.start + index, accented),
        ])}
      </span>,
    ]);

  return (
    <>
      <span className="hero-lead">{join(lead, 0, false)}</span>
      {accent.length > 0 ? (
        <>
          {" "}
          <span className="hero-accent">
            {join(accent, lead.length, true)}
          </span>
        </>
      ) : null}
    </>
  );
}

export function HeroSection({ siteConfig }: HeroSectionProps) {
  const { identity, hero, stackLayers, contact, bilingualOverrides } = siteConfig;
  const { locale, messages } = useHydratedLocale();
  const isBn = locale === "bn";
  const displayHeadline = isBn
    ? bilingualOverrides?.heroHeadlineBn?.trim() ||
      (hero.headline ===
      "Full-stack architecture built to [ship cleanly and hold under scale.]"
        ? "স্কেলযোগ্য [ফুল-স্ট্যাক ওয়েব, অ্যাপ ও এআই-ফার্স্ট সফটওয়্যার।]"
        : hero.headline)
    : hero.headline;
  const displaySubheadline = isBn
    ? bilingualOverrides?.heroSubheadlineBn?.trim() ||
      (hero.subheadline.startsWith("Partner & Technical Development Lead")
        ? messages.hero.defaultSubheadline
        : hero.subheadline)
    : hero.subheadline;
  const displayTitle = isBn
    ? bilingualOverrides?.identityTitleBn?.trim() ||
      (identity.title.includes("Full-Stack")
        ? messages.hero.defaultTitle
        : identity.title)
    : identity.title;
  const displayStatus = isBn
    ? bilingualOverrides?.identityStatusBn?.trim() ||
      (/web & software systems|thoughtful web systems/i.test(
        identity.statusLabel
      )
        ? messages.hero.defaultStatus
        : identity.statusLabel)
    : identity.statusLabel;
  const displayPrimaryCta = isBn
    ? bilingualOverrides?.heroPrimaryCtaBn?.trim() ||
      messages.hero.defaultPrimaryCta
    : hero.primaryCtaLabel || messages.hero.defaultPrimaryCta;
  const displaySecondaryCta = isBn
    ? bilingualOverrides?.heroSecondaryCtaBn?.trim() ||
      messages.hero.defaultSecondaryCta
    : hero.secondaryCtaLabel || messages.hero.defaultSecondaryCta;

  const sectionRef = React.useRef<HTMLElement>(null);
  const [copiedEmail, setCopiedEmail] = React.useState(false);
  const copyTimerRef = React.useRef<number | null>(null);

  useHeroScroll(sectionRef);

  React.useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  async function handleCopyEmail() {
    try {
      await navigator.clipboard.writeText(contact.email);
      setCopiedEmail(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopiedEmail(false);
      }, 2200);
    } catch {
      // Clipboard API requires secure context / user gesture
    }
  }

  const wordCount = displayHeadline
    .replaceAll("[", "")
    .replaceAll("]", "")
    .split(/\s+/u)
    .filter(Boolean).length;
  const afterTitle = WORD_START_MS + wordCount * WORD_STEP_MS;
  const delay = (ms: number) => ({ "--d": `${ms}ms` }) as React.CSSProperties;

  return (
    <section
      ref={sectionRef}
      aria-labelledby="hero-title"
      data-slot="home-hero"
      className="relative min-w-0 overflow-x-clip pt-[clamp(16px,3vw,40px)] pb-[calc(var(--section-space)/2)] lg:flex lg:min-h-[min(calc(100svh-var(--dock-space-top)),980px)] lg:flex-col lg:justify-center lg:pb-[clamp(72px,8vw,112px)]"
    >
      <style dangerouslySetInnerHTML={{ __html: HERO_CSS }} />

      <div className="grid min-w-0 items-center gap-x-[clamp(32px,5vw,68px)] gap-y-10 lg:grid-cols-[minmax(0,1.06fr)_minmax(0,0.94fr)]">
        <div className="hero-copy min-w-0">
          {/* Top Architectural Identity Strip */}
          <div
            className="hero-fade flex min-w-0 flex-wrap items-center gap-3.5"
            style={delay(0)}
          >
            <Monogram
              monogram={identity.monogram}
              avatarUrl={identity.avatarUrl}
              alt={identity.fullName}
              showDot={false}
              className="size-12 rounded-xs text-[14px]"
            />
            <div className="grid min-w-0 gap-0.5 leading-tight">
              <MonoLabel tone="accent" className="text-[10.5px] leading-snug tracking-[0.12em] sm:truncate sm:tracking-[0.14em]">
                {isBn
                  ? bilingualOverrides?.heroEyebrowBn?.trim() ||
                    messages.hero.eyebrow
                  : "00 // " + identity.fullName.toUpperCase() + " · " + messages.chrome.dhakaCity.toUpperCase()}
              </MonoLabel>
              <span className="text-[13.5px] leading-snug font-medium text-foreground sm:truncate sm:text-[14px]">
                {displayTitle}
              </span>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-xs border border-line bg-surface-translucent px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.1em] text-ink-soft sm:ml-auto">
              <StatusDot />
              <span>{displayStatus}</span>
            </span>
          </div>

          <h1
            id="hero-title"
            className="mt-6 mb-0 min-w-0 text-[clamp(2.5rem,5.2vw,4.65rem)] leading-[0.98] font-[630] tracking-[-0.045em] text-foreground"
          >
            <Headline title={displayHeadline} />
          </h1>

          <p
            className="hero-fade mt-6 mb-0 max-w-[54ch] text-lead text-ink-soft"
            style={delay(afterTitle + 80)}
          >
            {displaySubheadline}
          </p>

          <div
            className="hero-fade mt-8 flex min-w-0 flex-wrap items-center gap-3"
            style={delay(afterTitle + 180)}
          >
            <Magnetic className="max-sm:w-full">
              <Link
                href="#work"
                className={cn(
                  buttonVariants({ variant: "default", size: "lg" }),
                  "gap-2 max-sm:w-full"
                )}
              >
                <span>{displayPrimaryCta}</span>
                <span aria-hidden="true" className="translate-y-[-0.5px]">
                  →
                </span>
              </Link>
            </Magnetic>

            <Button
              type="button"
              variant="outline"
              size="lg"
              onClick={handleCopyEmail}
              className={cn(
                "gap-2 max-sm:w-full",
                copiedEmail && "border-primary text-foreground"
              )}
            >
              {copiedEmail ? (
                <Check className="size-3.5 text-primary-text" />
              ) : (
                <Copy className="size-3.5 text-muted-foreground" />
              )}
              <span>
                {copiedEmail
                  ? messages.hero.copiedEmail
                  : displaySecondaryCta}
              </span>
            </Button>

            <Link
              href="/story"
              className="inline-flex h-10 items-center gap-1.5 px-2 font-mono text-[11px] uppercase tracking-[0.11em] text-muted-foreground no-underline transition-colors hover:text-foreground"
            >
              <span>{messages.hero.storyLink}</span>
              <span aria-hidden="true">↗</span>
            </Link>
          </div>

          {/* Dynamic Verified Engineering Metric Strip */}
          <dl
            className="hero-fade mt-8 grid grid-cols-1 overflow-hidden rounded-sm border border-line bg-surface-translucent sm:grid-cols-3"
            style={delay(afterTitle + 240)}
          >
            {hero.metrics.slice(0, 3).map((metric, idx, list) => {
              const localizedLabel = pickLocalizedText(
                locale,
                metric.label,
                metric.labelBn ||
                  (isBn
                    ? messages.hero.defaultMetricsLabels[
                        metric.label as keyof typeof messages.hero.defaultMetricsLabels
                      ]
                    : null)
              );
              const localizedValue = pickLocalizedText(
                locale,
                metric.value,
                metric.valueBn
              );
              const localizedDetail = pickLocalizedText(
                locale,
                metric.detail,
                metric.detailBn
              );
              return (
                <div
                  key={`${metric.label}-${idx}`}
                  className={cn(
                    "p-3",
                    idx < 2 && "border-b border-line sm:border-b-0",
                    idx % 2 === 0 && "max-sm:border-r max-sm:border-line",
                    idx < list.length - 1 && "sm:border-r sm:border-line"
                  )}
                >
                  <dt className="font-mono text-[10px] uppercase tracking-[0.1em] text-muted-foreground">
                    {localizedLabel}
                  </dt>
                  <dd className="m-0 mt-1 text-[14px] font-semibold tracking-tight text-foreground">
                    <span>{localizedValue}</span>
                    {localizedDetail ? (
                      <span className="mt-0.5 block text-[11px] font-normal text-ink-soft">
                        {localizedDetail}
                      </span>
                    ) : null}
                  </dd>
                </div>
              );
            })}
          </dl>
        </div>

        <div className="hero-side min-w-0 w-full max-lg:mx-auto max-lg:max-w-[580px]">
          <DeferredHeroStack layers={stackLayers} />
        </div>
      </div>
    </section>
  );
}
