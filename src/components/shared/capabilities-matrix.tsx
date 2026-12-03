"use client";

import * as React from "react";
import {
  Box,
  Code2,
  Film,
  Globe,
  Layers,
  Palette,
  Server,
  Sparkles,
} from "lucide-react";
import { SpotlightCard } from "@/components/motion/home-motion";
import { useLocale } from "@/components/providers/locale-provider";
import { MonoLabel, TagList } from "@/components/ui/portfolio-primitives";
import type { ChromeCapabilitySummary } from "@/lib/chrome-data";
import type { PublicSkillTrack } from "@/lib/home-data";
import { pickLocalizedText } from "@/lib/i18n/localize";
import { SKILL_TIER_META, SKILL_TIER_ORDER } from "@/lib/project-meta";
import { cn } from "@/lib/utils";

const TIER_BN: Record<
  (typeof SKILL_TIER_ORDER)[number],
  { title: string; subtitle: string }
> = {
  CORE_STACK: {
    title: "কোর ইঞ্জিনিয়ারিং স্ট্যাক",
    subtitle:
      "দৈনন্দিন প্রোডাকশন সিস্টেমে ব্যবহৃত টাইপড ফ্রন্টএন্ড, ব্যাকএন্ড ও ডেটাবেস প্রযুক্তি।",
  },
  PROJECT_EXPERIENCE: {
    title: "প্রজেক্ট অভিজ্ঞতা",
    subtitle:
      "থ্রিডি ওয়েবজিএল, পেমেন্ট গেটওয়ে, কাস্টম সিএমএস ও ও-অথ ভিত্তিক লাইভ অ্যাপ্লিকেশন।",
  },
  CURRENTLY_EXPLORING: {
    title: "চলমান গবেষণা ও অন্বেষণ",
    subtitle:
      "এআই এজেন্টিক ওয়ার্কফ্লো, শেডার অপ্টিমাইজেশন এবং ক্রস-ডিসিপ্লিনারি প্রোডাক্ট বিল্ডিং।",
  },
};

function renderTrackIcon(iconKey: string) {
  switch (iconKey) {
    case "sparkles":
      return <Sparkles className="size-4" aria-hidden="true" />;
    case "box":
      return <Box className="size-4" aria-hidden="true" />;
    case "server":
      return <Server className="size-4" aria-hidden="true" />;
    case "film":
      return <Film className="size-4" aria-hidden="true" />;
    case "palette":
      return <Palette className="size-4" aria-hidden="true" />;
    case "globe":
      return <Globe className="size-4" aria-hidden="true" />;
    case "layers":
      return <Layers className="size-4" aria-hidden="true" />;
    case "code":
    default:
      return <Code2 className="size-4" aria-hidden="true" />;
  }
}

interface CapabilitiesMatrixProps {
  capabilities: ChromeCapabilitySummary[];
  skillTracks?: PublicSkillTrack[];
  compact?: boolean;
  className?: string;
}

export function CapabilitiesMatrix({
  capabilities,
  skillTracks,
  compact = false,
  className,
}: CapabilitiesMatrixProps) {
  const { locale } = useLocale();
  const hasTracks = Boolean(skillTracks && skillTracks.length > 0);

  return (
    <div className={cn("space-y-6", className)}>
      {hasTracks ? (
        <div
          className={cn(
            "grid grid-cols-1 gap-4",
            compact ? "md:grid-cols-2" : "md:grid-cols-2"
          )}
          data-reveal-stagger=""
        >
          {skillTracks!.map((track, idx) => {
            const title =
              locale === "bn" && track.nameBn?.trim()
                ? track.nameBn.trim()
                : track.name;
            const description =
              locale === "bn" && track.descriptionBn?.trim()
                ? track.descriptionBn.trim()
                : track.description;

            return (
              <SpotlightCard
                key={track.id}
                as="div"
                className="print-avoid-break flex flex-col justify-between p-5 sm:p-6 print:shadow-none"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 border-b border-line pb-3">
                    <div className="flex items-center gap-2 text-primary-text">
                      <span className="grid size-7 place-items-center rounded-xs border border-line bg-surface-raised">
                        {renderTrackIcon(track.iconKey)}
                      </span>
                      <MonoLabel tone="muted" data-numeric="">
                        {String(idx + 1).padStart(2, "0")} ·{" "}
                        {locale === "bn" ? "ট্র্যাক" : "Track"}
                      </MonoLabel>
                    </div>
                    <MonoLabel tone="accent" data-numeric="">
                      {track.capabilities.length}{" "}
                      {locale === "bn" ? "টি" : "items"}
                    </MonoLabel>
                  </div>

                  <h3 className="mt-4 text-[1.125rem] font-[620] tracking-[-0.025em] text-foreground">
                    {title}
                  </h3>

                  {!compact ? (
                    <p className="mt-1.5 text-small leading-relaxed text-ink-soft">
                      {description}
                    </p>
                  ) : null}

                  {track.capabilities.length > 0 ? (
                    <TagList
                      items={track.capabilities.map((cap) =>
                        pickLocalizedText(locale, cap.name, cap.nameBn)
                      )}
                      className="mt-4"
                    />
                  ) : (
                    <p className="mt-4 font-mono text-[11px] text-muted-foreground">
                      {locale === "bn"
                        ? "নতুন ডিসিপ্লিন যুক্ত করা হয়েছে — আইটেম যোগের অপেক্ষায়।"
                        : "Track initialized — ready for structured capabilities."}
                    </p>
                  )}
                </div>
              </SpotlightCard>
            );
          })}
        </div>
      ) : null}

      <div
        className={cn(
          "grid grid-cols-1 gap-4",
          compact ? "md:grid-cols-3" : "lg:grid-cols-3"
        )}
      >
        {SKILL_TIER_ORDER.map((tierKey) => {
          const meta = SKILL_TIER_META[tierKey];
          const bnMeta = TIER_BN[tierKey];
          const items = capabilities.filter((item) => item.tier === tierKey);

          return (
            <SpotlightCard
              key={tierKey}
              as="div"
              className="print-avoid-break flex flex-col justify-between p-6 print:shadow-none"
            >
              <div>
                <div className="flex items-center justify-between gap-2 border-b border-line pb-3.5">
                  <MonoLabel tone="muted">
                    {meta.index} · {locale === "bn" ? "স্তর" : "Tier"}
                  </MonoLabel>
                  <MonoLabel tone="accent" data-numeric="">
                    {items.length} {locale === "bn" ? "টি" : "items"}
                  </MonoLabel>
                </div>

                <h3 className="mt-4 text-headline tracking-tight text-foreground">
                  {locale === "bn" ? bnMeta.title : meta.title}
                </h3>

                {!compact ? (
                  <p className="mt-2 text-small leading-relaxed text-ink-soft">
                    {locale === "bn" ? bnMeta.subtitle : meta.subtitle}
                  </p>
                ) : null}

                <TagList
                  items={items.map((item) =>
                    pickLocalizedText(locale, item.name, item.nameBn)
                  )}
                  className="mt-5"
                />
              </div>
            </SpotlightCard>
          );
        })}
      </div>
    </div>
  );
}
