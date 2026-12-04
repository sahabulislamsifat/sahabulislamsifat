"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRightIcon } from "@/components/chrome/chrome-icons";
import { useCommandShortcutLabel } from "@/components/chrome/shortcut-key";
import { useLocale } from "@/components/providers/locale-provider";
import { buttonVariants } from "@/components/ui/button";
import {
  Kbd,
  MonoLabel,
  StatusDot,
  TraceLine,
  TraceStack,
  usePointerFine,
  usePrefersReducedMotion,
  type TraceStackLayer,
} from "@/components/ui/portfolio-primitives";
import type { ChromeData } from "@/lib/chrome-data";
import { pickLocalizedText } from "@/lib/i18n/localize";
import { cn } from "@/lib/utils";

const footerLinkClassName =
  "inline-flex min-h-11 items-center text-[15px] text-ink-soft no-underline transition-colors duration-200 hover:text-foreground focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring lg:min-h-9";

interface SiteFooterProps {
  data: ChromeData;
  onOpenCommandPalette: (mode?: "search" | "terminal") => void;
}

/**
 * 1:1 port of the external design reference SiteFooter adapted for Sahabul Islam Sifat:
 * - Band 1: Site discovery copy and hover-spreading 3D 6-layer TraceStack
 * - Band 2: 3-column directory (SITE, MORE with /notes & /now, SEARCH)
 * - Band 3: Oversized edge-to-edge "Sahabul Islam Sifat" wordmark with cursor-tracking radial gradient spotlight
 * - Band 4: Copyright, static Dhaka location, and stack summary
 */
export function SiteFooter({ data, onOpenCommandPalette }: SiteFooterProps) {
  const shortcutLabel = useCommandShortcutLabel();
  const { locale, messages, setLocale } = useLocale();
  const [spread, setSpread] = React.useState(false);
  const wordmarkRef = React.useRef<HTMLParagraphElement>(null);
  const pointerFine = usePointerFine();
  const reduceMotion = usePrefersReducedMotion();
  const spotlightEnabled = pointerFine && !reduceMotion;

  const fullName = data.identity.fullName;

  const githubUrl =
    data.profileLinks.find((l) => l.iconKey === "github")?.url ??
    "https://github.com/sahabulislamsifat";
  const agencyUrl =
    data.profileLinks.find((l) => l.label.toLowerCase().includes("desitudio"))
      ?.url ?? "https://desitudio.netlify.app";

  const endLayers: TraceStackLayer[] = data.stackLayers.map((layer, index) => ({
    label: pickLocalizedText(locale, layer.title, layer.titleBn),
    ...(index === data.stackLayers.length - 1
      ? { note: messages.footer.endOfTrace, tone: "accent" as const }
      : {}),
  }));

  React.useEffect(() => {
    const element = wordmarkRef.current;
    if (!element || !spotlightEnabled) return;

    let frame = 0;
    let clientX = 0;
    let clientY = 0;

    const writePosition = () => {
      frame = 0;
      const rect = element.getBoundingClientRect();
      element.style.setProperty("--wm-x", `${clientX - rect.left}px`);
      element.style.setProperty("--wm-y", `${clientY - rect.top}px`);
    };

    const schedulePosition = (x: number, y: number) => {
      clientX = x;
      clientY = y;
      if (!frame) frame = window.requestAnimationFrame(writePosition);
    };

    const onPointerEnter = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      const rect = element.getBoundingClientRect();
      element.style.setProperty("--wm-x", `${event.clientX - rect.left}px`);
      element.style.setProperty("--wm-y", `${event.clientY - rect.top}px`);
      element.setAttribute("data-lit", "");
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      if (!element.hasAttribute("data-lit")) {
        element.setAttribute("data-lit", "");
      }
      schedulePosition(event.clientX, event.clientY);
    };

    const onPointerLeave = () => {
      if (frame) {
        window.cancelAnimationFrame(frame);
        frame = 0;
      }
      element.removeAttribute("data-lit");
    };

    element.addEventListener("pointerenter", onPointerEnter);
    element.addEventListener("pointermove", onPointerMove, { passive: true });
    element.addEventListener("pointerleave", onPointerLeave);

    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      element.removeEventListener("pointerenter", onPointerEnter);
      element.removeEventListener("pointermove", onPointerMove);
      element.removeEventListener("pointerleave", onPointerLeave);
      element.removeAttribute("data-lit");
    };
  }, [spotlightEnabled]);

  return (
    <footer
      data-slot="site-footer"
      className="no-print relative mt-section-sm min-w-0 overflow-x-clip pb-[calc(var(--dock-space-bottom)+28px)] lg:pb-12"
    >
      <div className="shell">
        <TraceLine
          orientation="horizontal"
          duration={5.5}
          restAt={0.18}
          className="w-full"
        />

        {/* Band 1: Closing CTA & Hover-Spreading 3D Isometric 6-Layer TraceStack */}
        <div
          className="grid min-w-0 items-center gap-x-10 gap-y-6 pt-[clamp(40px,6vw,80px)] md:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]"
          onPointerEnter={(event) => {
            if (event.pointerType === "mouse") setSpread(true);
          }}
          onPointerLeave={() => setSpread(false)}
          onFocus={() => setSpread(true)}
          onBlur={(event) => {
            if (
              !event.currentTarget.contains(event.relatedTarget as Node | null)
            ) {
              setSpread(false);
            }
          }}
        >
          <div className="min-w-0">
            <MonoLabel tone="muted" className="flex items-center gap-2.5">
              <StatusDot />
              <span>{messages.footer.activePractice}</span>
            </MonoLabel>

            <h2 className="mt-4 mb-0 max-w-[18ch] text-title text-balance">
              {locale === "bn" && data.bilingualOverrides?.footerNoteBn?.trim()
                ? data.bilingualOverrides.footerNoteBn.trim()
                : messages.footer.heading}
            </h2>

            <p className="mt-3.5 mb-0 max-w-[46ch] text-[15px] leading-[1.6] text-muted-foreground">
              {messages.footer.discoveryCopy}
            </p>
            <Link
              href="/work"
              className={cn(
                buttonVariants({ variant: "outline", size: "default" }),
                "mt-4 gap-2 no-underline"
              )}
            >
              <span>{messages.footer.browseSystems}</span>
              <ArrowRightIcon aria-hidden="true" className="size-3.5" />
            </Link>
          </div>

          <div className="relative min-w-0 max-md:-mx-4 max-md:-mb-4">
            <TraceStack
              layers={endLayers}
              open={spread}
              className="trace-stack--footer h-[280px] w-full md:h-[360px]"
            />
            <p
              aria-hidden="true"
              className="mono-label m-0 -mt-3 text-center text-muted-foreground md:-mt-6"
            >
              {messages.hero.pipelineVerified}
            </p>
          </div>
        </div>

        {/* Band 2: Multi-Column Architectural Directory */}
        <nav
          aria-label="Footer"
          className="mt-[clamp(44px,6vw,80px)] grid min-w-0 grid-cols-2 gap-x-8 gap-y-8 border-t border-line pt-10 sm:grid-cols-3"
        >
          <div className="min-w-0">
            <MonoLabel className="mb-3 block">{messages.footer.routesHeading}</MonoLabel>
            <ul className="m-0 grid list-none p-0">
              <li>
                <Link href="/" className={footerLinkClassName}>
                  {messages.nav.home}
                </Link>
              </li>
              <li>
                <Link href="/work" className={footerLinkClassName}>
                  {messages.footer.workLinkLabel}
                </Link>
              </li>
              <li>
                <Link href="/story" className={footerLinkClassName}>
                  {messages.nav.story}
                </Link>
              </li>
              <li>
                <Link href="/resume" className={footerLinkClassName}>
                  {messages.nav.resume}
                </Link>
              </li>
              <li>
                <Link href="/links" className={footerLinkClassName}>
                  {messages.nav.links}
                </Link>
              </li>
            </ul>
          </div>

          <div className="min-w-0">
            <MonoLabel className="mb-3 block">{messages.footer.writingHeading}</MonoLabel>
            <ul className="m-0 grid list-none p-0">
              <li>
                <Link href="/notes" className={footerLinkClassName}>
                  {messages.nav.notes}
                </Link>
              </li>
              <li>
                <Link href="/now" className={footerLinkClassName}>
                  {messages.nav.now}
                </Link>
              </li>
              <li>
                <a
                  href="https://flywithsafety.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={footerLinkClassName}
                >
                  Fly With Safety <span aria-hidden="true">&nbsp;↗</span>
                  <span className="sr-only">, opens in a new tab</span>
                </a>
              </li>
              <li>
                <a
                  href={agencyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={footerLinkClassName}
                >
                  DeSitudio <span aria-hidden="true">&nbsp;↗</span>
                  <span className="sr-only">, opens in a new tab</span>
                </a>
              </li>
              <li>
                <a
                  href={githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={footerLinkClassName}
                >
                  GitHub <span aria-hidden="true">&nbsp;↗</span>
                  <span className="sr-only">, opens in a new tab</span>
                </a>
              </li>
            </ul>
          </div>

          <div className="min-w-0 max-sm:col-span-2">
            <MonoLabel className="mb-3 block">{messages.footer.paletteHeading}</MonoLabel>
            <p className="m-0 text-[13px] leading-relaxed text-muted-foreground">
              {messages.footer.paletteCopy}
            </p>
            <button
              type="button"
              onClick={() => onOpenCommandPalette("search")}
              className={cn(
                buttonVariants({ variant: "outline", size: "default" }),
                "mt-3.5 gap-2"
              )}
            >
              <span>
                {messages.footer.paletteHeading} <Kbd className="mx-0.5">{shortcutLabel}</Kbd>
              </span>
              <ArrowRightIcon className="size-3.5 shrink-0" />
            </button>
          </div>
        </nav>

        {/* Band 3: Edge-to-Edge Wordmark with Cursor-Tracking Radial Gradient Spotlight */}
        <p
          ref={wordmarkRef}
          aria-hidden="true"
          data-slot="footer-wordmark"
          className="pointer-events-none relative m-0 mt-[clamp(56px,9vw,120px)] overflow-hidden [container-type:inline-size] select-none"
        >
          <span className="footer-wordmark__back absolute inset-0 block text-[clamp(1.6rem,9.2cqi,9.5rem)] leading-[0.9] font-[640] tracking-[-0.055em] whitespace-nowrap">
            {fullName}
          </span>
          <span className="footer-wordmark__front relative block bg-[linear-gradient(180deg,var(--theme-ink)_10%,var(--theme-paper)_92%)] bg-clip-text text-[clamp(1.6rem,9.2cqi,9.5rem)] leading-[0.9] font-[640] tracking-[-0.055em] whitespace-nowrap text-transparent">
            {fullName}
          </span>
          <span
            aria-hidden="true"
            className="footer-wordmark__light pointer-events-none absolute inset-0 block text-[clamp(1.6rem,9.2cqi,9.5rem)] leading-[0.9] font-[640] tracking-[-0.055em] whitespace-nowrap"
          >
            {fullName}
          </span>
        </p>

        {/* Band 4: Meta Bar with Static Dhaka Location + Single-Instance Language Switcher */}
        <div className="mt-8 flex min-w-0 flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-line pt-6 text-[13px] text-muted-foreground">
          <div className="flex flex-wrap items-center gap-3">
            <p className="m-0" suppressHydrationWarning>
              © 2026 {fullName}
            </p>
            <span aria-hidden="true" className="text-line-strong">·</span>
            <span>{messages.footer.baseLocation}</span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <p className="m-0 hidden font-mono text-[11.5px] sm:block">
              Next.js 16 · PostgreSQL · Cloudflare R2 · Vercel
            </p>
            <div
              role="group"
              data-slot="footer-locale-switcher"
              aria-label={messages.footer.languageLabel}
              className="inline-flex items-center gap-0.5 rounded-xs border border-line bg-surface-translucent p-0.5"
            >
              <button
                type="button"
                aria-pressed={locale === "en"}
                onClick={() => setLocale("en")}
                className={cn(
                  "pressable min-h-11 min-w-11 cursor-pointer rounded-xs px-2.5 py-1 font-mono text-[11px] font-medium transition-colors lg:min-h-0 lg:min-w-0",
                  locale === "en"
                    ? "bg-foreground text-background"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                EN
              </button>
              <button
                type="button"
                aria-pressed={locale === "bn"}
                onClick={() => setLocale("bn")}
                className={cn(
                  "pressable min-h-11 min-w-11 cursor-pointer rounded-xs px-2.5 py-1 text-[11.5px] font-medium transition-colors lg:min-h-0 lg:min-w-0",
                  locale === "bn"
                    ? "bg-foreground text-background"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                বাংলা
              </button>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
