"use client";

import * as React from "react";
import Link from "next/link";
import { Check, Copy } from "lucide-react";
import { Monogram } from "@/components/chrome/chrome-icons";
import { DeferredHeroStack } from "@/components/home/deferred-hero-stack";
import { splitHeadline } from "@/components/home/stack-trace-data";
import { Magnetic } from "@/components/motion/home-motion";
import { useHydratedLocale } from "@/components/providers/locale-provider";
import { Button, buttonVariants } from "@/components/ui/button";
import { MonoLabel, StatusDot } from "@/components/ui/portfolio-primitives";
import { pickLocalizedText } from "@/lib/i18n/localize";
import type { SiteConfigPayload } from "@/lib/validations";
import { cn } from "@/lib/utils";

interface HeroSectionProps {
  siteConfig: SiteConfigPayload;
}

function Headline({ title }: { title: string }) {
  const { lead, accent } = splitHeadline(title);

  return (
    <>
      {lead.join(" ")}
      {accent.length > 0 ? (
        <>
          {" "}
          <span className="text-accent-gradient">{accent.join(" ")}</span>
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

  const [copiedEmail, setCopiedEmail] = React.useState(false);
  const copyTimerRef = React.useRef<number | null>(null);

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

  return (
    <section
      aria-labelledby="hero-title"
      data-slot="home-hero"
      className="relative min-w-0 overflow-x-clip pt-4 pb-8 lg:flex lg:min-h-[min(calc(100svh-var(--dock-space-top)),980px)] lg:flex-col lg:justify-center lg:pt-[clamp(16px,3vw,40px)] lg:pb-[clamp(72px,8vw,112px)]"
    >
      <div className="grid min-w-0 items-center gap-x-[clamp(32px,5vw,68px)] gap-y-6 lg:grid-cols-[minmax(0,1.06fr)_minmax(0,0.94fr)] lg:gap-y-10">
        <div className="min-w-0">
          {/* Top Architectural Identity Strip */}
          <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2 lg:gap-3.5">
            <Monogram
              monogram={identity.monogram}
              avatarUrl={identity.avatarUrl}
              alt={identity.fullName}
              showDot={false}
              className="size-10 rounded-xs text-[13px] sm:size-12 sm:text-[14px]"
            />
            <div className="grid min-w-0 gap-0.5 leading-tight">
              <MonoLabel tone="accent" className="text-[9px] leading-snug tracking-[0.1em] sm:truncate sm:text-[10.5px] sm:tracking-[0.14em]">
                {isBn
                  ? bilingualOverrides?.heroEyebrowBn?.trim() ||
                    messages.hero.eyebrow
                  : "00 // " + identity.fullName.toUpperCase() + " · " + messages.chrome.dhakaCity.toUpperCase()}
              </MonoLabel>
              <span className="text-[12.5px] leading-snug font-medium text-foreground sm:truncate sm:text-[14px]">
                {displayTitle}
              </span>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-xs border border-line bg-surface-translucent px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.08em] text-ink-soft sm:ml-auto sm:px-2.5 sm:py-1 sm:text-[10px] sm:tracking-[0.1em]">
              <StatusDot />
              <span>{displayStatus}</span>
            </span>
          </div>

          <h1
            id="hero-title"
            className="mt-5 mb-0 min-w-0 text-[clamp(2.125rem,8.7vw,3.75rem)] leading-[1.06] font-[630] tracking-[-0.045em] text-foreground lg:mt-6 lg:text-[clamp(2.5rem,5.2vw,4.65rem)] lg:leading-[0.98]"
          >
            <Headline title={displayHeadline} />
          </h1>

          <p className="mt-4 mb-0 max-w-[54ch] text-[15px] leading-[1.6] text-ink-soft lg:mt-6 lg:text-lead">
            {displaySubheadline}
          </p>

          <div className="mt-6 grid min-w-0 grid-cols-2 items-center gap-2 lg:mt-8 lg:flex lg:flex-wrap lg:gap-3">
            <Magnetic className="max-lg:w-full">
              <Link
                href="#work"
                className={cn(
                  buttonVariants({ variant: "default", size: "lg" }),
                  "min-h-11 gap-2 max-lg:w-full max-lg:justify-center max-lg:px-2 max-lg:text-[12px]"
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
                "min-h-11 gap-2 max-lg:w-full max-lg:justify-center max-lg:px-2 max-lg:text-[12px]",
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
              className="hidden h-10 items-center gap-1.5 px-2 font-mono text-[11px] uppercase tracking-[0.11em] text-muted-foreground no-underline transition-colors hover:text-foreground lg:inline-flex"
            >
              <span>{messages.hero.storyLink}</span>
              <span aria-hidden="true">↗</span>
            </Link>
          </div>

          {/* Dynamic Verified Engineering Metric Strip */}
          <dl className="mt-6 grid grid-cols-2 overflow-hidden rounded-sm border border-line bg-surface-translucent sm:grid-cols-3 lg:mt-8">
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

        <div className="hidden min-w-0 w-full max-lg:mx-auto max-lg:max-w-[580px] lg:block">
          <DeferredHeroStack layers={stackLayers} />
        </div>
      </div>
    </section>
  );
}
