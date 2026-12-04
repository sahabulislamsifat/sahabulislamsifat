"use client";

import { useLocale } from "@/components/providers/locale-provider";
import {
  ArchitecturalCorners,
  Section,
} from "@/components/ui/portfolio-primitives";
import { pickLocalizedText } from "@/lib/i18n/localize";
import type { SiteConfigPayload } from "@/lib/validations";

function getInitials(name: string): string {
  return name
    .split(/\s+/u)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function QuoteBand({
  quoteBand,
  quoteTextBn,
  className,
}: {
  quoteBand: SiteConfigPayload["quoteBand"];
  quoteTextBn?: string | null;
  className?: string;
}) {
  const { locale, messages } = useLocale();
  const baseQuote = quoteBand.quote.trim();
  const quote = pickLocalizedText(
    locale,
    baseQuote,
    quoteBand.quoteBn || quoteTextBn
  ).trim();
  if (!quoteBand.enabled || !quote) return null;

  const author = quoteBand.author.trim() || "Sahabul Islam Sifat";
  const role = pickLocalizedText(locale, quoteBand.role, quoteBand.roleBn).trim();
  const context = pickLocalizedText(
    locale,
    quoteBand.context ?? "",
    quoteBand.contextBn
  ).trim();
  const initials = getInitials(author) || "SI";

  return (
    <Section aria-label={messages.quote.eyebrow} className={className} spacing="compact">
      <figure
        data-slot="testimonial"
        data-interactive-surface=""
        data-spotlight=""
        data-reveal=""
        className="relative isolate m-0 min-w-0 overflow-hidden rounded-sm border border-line bg-surface-solid px-6 py-8 shadow-raised transition-colors duration-200 sm:px-10 sm:py-12"
      >
        <ArchitecturalCorners />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 h-full w-1 bg-[linear-gradient(180deg,var(--theme-accent),transparent)]"
        />

        <p className="mono-label m-0 flex flex-wrap items-center gap-2.5 text-primary-text">
          <span>{messages.quote.eyebrow}</span>
          {context ? (
            <>
              <span aria-hidden="true" className="text-line-strong">
                ·
              </span>
              <span className="text-muted-foreground">{context}</span>
            </>
          ) : null}
        </p>

        <blockquote className="mt-5 mb-0 min-w-0 max-w-[30ch] text-[clamp(1.65rem,3.6vw,3rem)] leading-[1.12] font-[620] tracking-[-0.035em] text-balance text-foreground [overflow-wrap:anywhere]">
          &ldquo;{quote}&rdquo;
        </blockquote>

        <figcaption className="mt-8 flex min-w-0 max-w-full flex-wrap items-center gap-x-4 gap-y-2 border-t border-line pt-5 text-[14.5px] text-muted-foreground">
          <span
            aria-hidden="true"
            className="grid size-10 shrink-0 place-items-center rounded-sm border border-primary-line/35 bg-primary-soft text-[12px] font-semibold tracking-[0.04em] text-primary-text"
          >
            {initials}
          </span>
          <span className="grid min-w-0 flex-1 basis-48 gap-0.5">
            <span className="min-w-0 font-semibold text-foreground [overflow-wrap:anywhere]">
              {author}
            </span>
            {role ? (
              <span className="min-w-0 text-[13px] [overflow-wrap:anywhere]">
                {role}
              </span>
            ) : null}
          </span>
        </figcaption>
      </figure>
    </Section>
  );
}
