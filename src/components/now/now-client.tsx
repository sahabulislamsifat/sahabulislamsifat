"use client";

import Link from "next/link";
import { WhatsAppIcon } from "@/components/chrome/chrome-icons";
import { ArrowRight, ArrowUpRight, GraduationCap } from "lucide-react";
import { SpotlightCard } from "@/components/motion/home-motion";
import { useLocale } from "@/components/providers/locale-provider";
import { GitHubPulseCard } from "@/components/shared/github-pulse-card";
import { buttonVariants } from "@/components/ui/button";
import {
  MonoLabel,
  PageHeader,
  StatusDot,
} from "@/components/ui/portfolio-primitives";
import type { GitHubSnapshot } from "@/lib/github";
import { pickLocalizedText } from "@/lib/i18n/localize";
import type { PublicNowEntry } from "@/lib/public-pages-data";
import type { SiteConfigPayload } from "@/lib/validations";
import { cn } from "@/lib/utils";

const NOW_BUCKET_ORDER = ["Building", "Exploring", "Growing"] as const;

const BUCKET_BN: Record<string, string> = {
  Building: "নির্মাণাধীন",
  Exploring: "অন্বেষণ",
  Growing: "বিকাশ ও নেতৃত্ব",
};

interface NowClientProps {
  siteConfig: SiteConfigPayload;
  snapshotLabel: string;
  snapshotLabelBn?: string;
  entries: PublicNowEntry[];
  visitorCount: number;
  githubSnapshot?: GitHubSnapshot | null;
}

export function NowClient({
  siteConfig,
  snapshotLabel,
  snapshotLabelBn,
  entries,
  visitorCount,
  githubSnapshot = null,
}: NowClientProps) {
  const { locale, messages } = useLocale();
  const isBn = locale === "bn";
  const primaryEdu = siteConfig.biography.education[0];
  const communityEntry = siteConfig.biography.community[0];
  const locationText = pickLocalizedText(
    locale,
    siteConfig.identity.location,
    siteConfig.bilingualOverrides.identityLocationBn ||
      (isBn ? "ঢাকা, বাংলাদেশ" : null)
  );

  return (
    <>
      <PageHeader
        eyebrow={messages.nowPage.eyebrow}
        title={messages.nowPage.title}
        description={
          isBn
            ? `${locationText} থেকে বর্তমান ইঞ্জিনিয়ারিং অগ্রাধিকার, এআই ওয়ার্কফ্লো এবং প্রতিদিনের চর্চা।`
            : `Current engineering priorities, AI-first workflows, academic life, and daily cadence from ${siteConfig.identity.location}.`
        }
      >
        <div className="mt-6 inline-flex flex-wrap items-center gap-2.5 rounded-sm border border-line bg-surface-solid px-4 py-2 font-mono text-[11px] uppercase tracking-[0.11em] text-ink-soft shadow-raised">
          <StatusDot />
          <span>
            {messages.nowPage.snapshotPrefix} ·{" "}
            {isBn ? snapshotLabelBn ?? snapshotLabel : snapshotLabel}
          </span>
          <span aria-hidden="true" className="text-muted-foreground/50">
            ·
          </span>
          <span className="text-primary-text">
            {isBn && siteConfig.bilingualOverrides.identityStatusBn?.trim()
              ? siteConfig.bilingualOverrides.identityStatusBn.trim()
              : isBn
                ? messages.hero.defaultStatus
                : siteConfig.identity.statusLabel}
          </span>
          <span aria-label={messages.nowPage.visitorCount} className="border-l border-line pl-2 text-muted-foreground tabular-nums">
            {messages.nowPage.visitorCount}: {new Intl.NumberFormat(isBn ? "bn-BD" : "en-US").format(visitorCount)}
          </span>
        </div>
      </PageHeader>

      <section
        aria-label={isBn ? "বর্তমান মনোযোগের ক্ষেত্র" : "Current focus areas"}
        className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
        data-reveal-stagger=""
      >
        {NOW_BUCKET_ORDER.map((bucketName, index) => {
          const bucketEntries = entries.filter(
            (entry) => entry.bucket.toLowerCase() === bucketName.toLowerCase()
          );

          return (
            <SpotlightCard
              key={bucketName}
              as="article"
              className="flex flex-col justify-between p-6"
            >
              <div>
                <div className="flex items-center justify-between gap-2 border-b border-line pb-3.5">
                  <MonoLabel tone="accent" data-numeric="">
                    0{index + 1} · {isBn ? BUCKET_BN[bucketName] ?? bucketName : bucketName}
                  </MonoLabel>
                  <MonoLabel tone="muted" data-numeric="">
                    {String(bucketEntries.length).padStart(2, "0")}
                  </MonoLabel>
                </div>

                <div className="mt-5 space-y-5">
                  {bucketEntries.map((entry) => (
                    <div key={entry.title} className="space-y-1.5">
                      <h2 className="text-[16px] font-semibold tracking-[-0.015em] text-foreground">
                        {pickLocalizedText(locale, entry.title, entry.titleBn)}
                      </h2>
                      <p className="text-[14px] leading-[1.64] text-ink-soft">
                        {pickLocalizedText(locale, entry.detail, entry.detailBn)}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </SpotlightCard>
          );
        })}
      </section>

      {/* Academic & Community Anchor (Dhaka Central University + BADHON) */}
      <SpotlightCard className="mt-6 p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
          <div className="flex items-center gap-2 text-primary-text">
            <GraduationCap className="size-4" aria-hidden="true" />
            <MonoLabel tone="accent">
              {messages.nowPage.academicFocus}
            </MonoLabel>
          </div>
          <MonoLabel tone="muted">
            {pickLocalizedText(
              locale,
              siteConfig.biography.roots.hometown,
              siteConfig.biography.roots.hometownBn
            )}{" "}
            →{" "}
            {pickLocalizedText(
              locale,
              siteConfig.biography.roots.currentBase,
              siteConfig.biography.roots.currentBaseBn
            )}
          </MonoLabel>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-2">
          {primaryEdu ? (
            <div>
              <h2 className="m-0 text-[15.5px] font-semibold text-foreground">
                {pickLocalizedText(
                  locale,
                  primaryEdu.institution,
                  primaryEdu.institutionBn
                )}
              </h2>
              <p className="m-0 mt-1 text-[13.5px] text-ink-soft">
                {pickLocalizedText(locale, primaryEdu.degree, primaryEdu.degreeBn)}{" "}
                · {pickLocalizedText(locale, primaryEdu.result, primaryEdu.resultBn)}
              </p>
              {primaryEdu.institutionUrl ? (
                <a
                  href={primaryEdu.institutionUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-flex min-h-11 items-center gap-1 font-mono text-[11.5px] text-primary-text no-underline hover:underline"
                >
                  <span>dcu.ac.bd</span>
                  <ArrowUpRight className="size-3.5" aria-hidden="true" />
                </a>
              ) : null}
            </div>
          ) : null}

          {communityEntry ? (
            <div>
              <h2 className="m-0 text-[15.5px] font-semibold text-foreground">
                {pickLocalizedText(
                  locale,
                  communityEntry.organization,
                  communityEntry.organizationBn
                )}
              </h2>
              <p className="m-0 mt-1 text-[13.5px] text-ink-soft">
                {pickLocalizedText(
                  locale,
                  communityEntry.role,
                  communityEntry.roleBn
                )}{" "}
                ·{" "}
                {pickLocalizedText(
                  locale,
                  communityEntry.context,
                  communityEntry.contextBn
                )}{" "}
                —{" "}
                {pickLocalizedText(
                  locale,
                  communityEntry.summary,
                  communityEntry.summaryBn
                )}
              </p>
            </div>
          ) : null}
        </div>
      </SpotlightCard>

      {githubSnapshot ? (
        <GitHubPulseCard snapshot={githubSnapshot} className="mt-6 p-6" />
      ) : null}

      {/* Bottom Philosophy & Route Handoff */}
      <SpotlightCard className="mt-6 flex flex-col justify-between gap-6 p-6 lg:flex-row lg:items-center lg:p-7">
        <div className="max-w-xl space-y-1.5">
          <MonoLabel tone="muted">{messages.nowPage.operatingRhythm}</MonoLabel>
          <p className="text-[15px] leading-[1.64] text-ink-soft">
            {isBn && siteConfig.bilingualOverrides.identityPhilosophyBn?.trim()
              ? siteConfig.bilingualOverrides.identityPhilosophyBn.trim()
              : siteConfig.identity.philosophy}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <a
            href={siteConfig.contact.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(buttonVariants({ variant: "outline", size: "sm" }), "max-lg:min-h-11")}
          >
            <WhatsAppIcon className="size-3.5" />
            <span>{messages.contact.whatsappLabel}</span>
            <ArrowUpRight className="size-3.5" aria-hidden="true" />
          </a>
          <Link
            href="/work"
            className={cn(buttonVariants({ variant: "ink", size: "sm" }), "max-lg:min-h-11")}
          >
            <span>{isBn ? "সব প্রজেক্ট দেখুন" : "Explore work"}</span>
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>

          <Link
            href="/story"
            className={cn(buttonVariants({ variant: "outline", size: "sm" }), "max-lg:min-h-11")}
          >
            <span>{messages.nav.story}</span>
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>

          <Link
            href="/notes"
            className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "max-lg:min-h-11")}
          >
            <span>{messages.nav.notes}</span>
          </Link>
        </div>
      </SpotlightCard>
    </>
  );
}
