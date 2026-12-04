"use client";

import { DottedWorldMap } from "@/components/home/dotted-world-map";
import { MiniTerminal } from "@/components/home/mini-terminal";
import { MobileShowcaseCard } from "@/components/home/mobile-showcase-card";
import { TiltTile } from "@/components/home/tilt-tile";
import { VenturesSpotlight } from "@/components/home/ventures-spotlight";
import { useHydratedLocale } from "@/components/providers/locale-provider";
import { AnimatedNumber } from "@/components/ui/animated-number";
import { Section, SectionHeading } from "@/components/ui/portfolio-primitives";
import type { HomeData } from "@/lib/home-data";
import { pickLocalizedText } from "@/lib/i18n/localize";

const TILE_PAD = "p-[clamp(20px,2.6vw,30px)]";

interface BentoOverviewProps {
  data: HomeData;
}

export function BentoOverview({ data }: BentoOverviewProps) {
  const { locale, messages } = useHydratedLocale();
  const gp = data.siteConfig.globalPresence;

  return (
    <Section aria-labelledby="ventures-leadership-heading" id="ventures">
      <SectionHeading
        id="ventures-leadership-heading"
        index="01"
        eyebrow={messages.ventures.eyebrow}
        title={messages.ventures.title}
        description={messages.ventures.description}
      />

      <div className="min-w-0 space-y-4 sm:space-y-5">
        <VenturesSpotlight ventures={data.siteConfig.ventures} />

        {/* Studio Telemetry Row: Switchable Mobile Stage (7 cols) · World Map (5 cols) · Interactive Portfolio CLI (12 cols) */}
        <div className="depth-bento grid min-w-0 grid-cols-1 gap-3 sm:gap-4 lg:grid-cols-12">
          <MobileShowcaseCard
            projects={data.mobileShowcaseProjects}
            className="lg:col-span-7"
          />

          <TiltTile
            frameClassName="lg:col-span-5"
            className={`relative flex flex-col justify-between overflow-hidden ${TILE_PAD}`}
          >
            <div className="flex items-center justify-between gap-2">
              <p className="mono-label m-0 text-muted-foreground">
                {messages.bento.worldEyebrow}
              </p>
            </div>

            <h3 data-par="2" className="mt-3 mb-0 min-w-0 break-words text-[1.25rem] font-[620] tracking-[-0.025em] text-foreground">
              {pickLocalizedText(locale, gp.baseCity, gp.baseCityBn)},{" "}
              {pickLocalizedText(locale, gp.baseCountry, gp.baseCountryBn)}
            </h3>

            <div className="mt-4 flex flex-1 flex-col justify-center">
              <DottedWorldMap presence={data.siteConfig.globalPresence} />
            </div>
            <div className="mt-3 flex min-w-0 flex-wrap items-center justify-between gap-3 border-t border-line pt-3 font-mono text-[11px] text-muted-foreground">
              <span className="min-w-0 break-words">{messages.bento.visitorCount}</span>
              <AnimatedNumber
                value={data.totalVisitors}
                locale={locale === "bn" ? "bn-BD" : "en-US"}
                className="shrink-0 text-primary-text"
              />
            </div>
          </TiltTile>

          <MiniTerminal data={data} className="lg:col-span-12" />
        </div>
      </div>
    </Section>
  );
}
