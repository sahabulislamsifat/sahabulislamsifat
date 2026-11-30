"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowUpRight, Check, Copy, Search } from "lucide-react";
import { DhakaClock } from "@/components/chrome/dhaka-clock";
import { useCommandShortcutLabel } from "@/components/chrome/shortcut-key";
import { Button } from "@/components/ui/button";
import type { ChromeData } from "@/lib/chrome-data";
import { cn } from "@/lib/utils";

interface SiteFooterProps {
  data: ChromeData;
  onOpenCommandPalette: (mode?: "search" | "terminal") => void;
}

const SITE_LINKS = [
  { label: "Home", href: "/" },
  { label: "Work", href: "/work" },
  { label: "Story", href: "/story" },
  { label: "Résumé", href: "/resume" },
  { label: "Links", href: "/links" },
] as const;

export function SiteFooter({ data, onOpenCommandPalette }: SiteFooterProps) {
  const shortcutLabel = useCommandShortcutLabel();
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
      await navigator.clipboard.writeText(data.contact.email);
      setCopiedEmail(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopiedEmail(false);
      }, 2200);
    } catch {
      // Clipboard API may be unavailable without user gesture permission
    }
  }

  const githubUrl =
    data.profileLinks.find((l) => l.iconKey === "github")?.url ??
    "https://github.com/sahabulislamsifat";
  const linkedinUrl =
    data.profileLinks.find((l) => l.iconKey === "linkedin")?.url ??
    "https://linkedin.com/in/sahabulislamsifat";
  const agencyUrl =
    data.profileLinks.find((l) => l.label.toLowerCase().includes("desitudio"))
      ?.url ?? "https://desitudio.netlify.app";

  // Layer 01 (Interface) sits at the top of the isometric stack; Layer 06 (Release) at the base.
  const isometricLayers = [...data.stackLayers];

  return (
    <footer className="border-t border-border-subtle bg-canvas text-text-primary no-print">
      <div className="mx-auto max-w-[1160px] px-5 pt-16 pb-8 sm:px-8 lg:pt-20">
        {/* Band 1: Closing CTA + Compact 6-Layer Isometric Stack Graphic */}
        <div className="grid items-center gap-10 border-b border-border-subtle pb-14 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-7">
            <div className="inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.14em] text-text-muted uppercase">
              <span
                aria-hidden="true"
                className="size-2 rounded-full bg-accent"
              />
              <span>Open to thoughtful collaborations</span>
            </div>

            <h2 className="max-w-xl text-2xl font-bold tracking-[-0.035em] text-text-primary sm:text-4xl sm:leading-[1.08]">
              Let&apos;s talk about what comes next.
            </h2>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <Button
                type="button"
                onClick={handleCopyEmail}
                className="font-mono text-xs"
              >
                {copiedEmail ? (
                  <Check className="size-3.5" />
                ) : (
                  <Copy className="size-3.5" />
                )}
                <span>
                  {copiedEmail
                    ? `Copied ${data.contact.email}`
                    : `Copy ${data.contact.email}`}
                </span>
              </Button>

              <Button asChild variant="outline">
                <a href={githubUrl} target="_blank" rel="noopener noreferrer">
                  <span>GitHub</span>
                  <ArrowUpRight className="size-3.5 text-text-muted" />
                </a>
              </Button>

              <Button asChild variant="outline">
                <a href={linkedinUrl} target="_blank" rel="noopener noreferrer">
                  <span>LinkedIn</span>
                  <ArrowUpRight className="size-3.5 text-text-muted" />
                </a>
              </Button>
            </div>
          </div>

          <div className="flex flex-col items-start lg:col-span-5 lg:items-end">
            <div
              aria-hidden="true"
              className="group relative flex w-full max-w-[260px] flex-col items-center rounded-sm border border-border-subtle bg-subtle/70 px-6 py-7"
            >
              <div className="relative h-[138px] w-[144px] [perspective:700px]">
                <div className="relative h-full w-full [transform-style:preserve-3d]">
                  {isometricLayers.map((layer, index) => {
                    const topOffset = index * 16;
                    const isTop = index === 0;
                    return (
                      <div
                        key={layer.index}
                        style={{
                          top: `${topOffset}px`,
                          zIndex: isometricLayers.length - index,
                          transform: "rotateX(55deg) rotateZ(-45deg)",
                        }}
                        className={cn(
                          "absolute left-1/2 flex h-[76px] w-[76px] -translate-x-1/2 items-end justify-between rounded-sm border p-1.5 transition-transform duration-300 group-hover:translate-y-[-2px]",
                          isTop
                            ? "border-accent/60 bg-accent-soft shadow-xs"
                            : "border-border-strong bg-surface/95"
                        )}
                      >
                        <span className="font-mono text-[9px] font-medium text-text-muted">
                          {layer.index}
                        </span>
                        <span className="truncate font-mono text-[8px] text-text-secondary">
                          {layer.title}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <p className="mt-4 font-mono text-[10px] tracking-[0.14em] text-text-muted uppercase">
                6 LAYERS · STACK COMPLETE
              </p>
            </div>
          </div>
        </div>

        {/* Band 2: 3-Column Footer Directory */}
        <div className="grid gap-8 border-b border-border-subtle py-10 sm:grid-cols-3">
          <div>
            <h3 className="mb-3 font-mono text-[11px] font-medium tracking-[0.14em] text-text-muted uppercase">
              Site
            </h3>
            <ul className="space-y-2 text-sm">
              {SITE_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-text-secondary transition-colors hover:text-text-primary"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-3 font-mono text-[11px] font-medium tracking-[0.14em] text-text-muted uppercase">
              More
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link
                  href="/now"
                  className="text-text-secondary transition-colors hover:text-text-primary"
                >
                  Now
                </Link>
              </li>
              <li>
                <a
                  href={agencyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-text-secondary transition-colors hover:text-text-primary"
                >
                  <span>DeSitudio</span>
                  <ArrowUpRight className="size-3 text-text-muted" />
                </a>
              </li>
              <li>
                <a
                  href={githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-text-secondary transition-colors hover:text-text-primary"
                >
                  <span>Source</span>
                  <ArrowUpRight className="size-3 text-text-muted" />
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="mb-3 font-mono text-[11px] font-medium tracking-[0.14em] text-text-muted uppercase">
              Search
            </h3>
            <button
              type="button"
              onClick={() => onOpenCommandPalette("search")}
              className="group flex w-full items-center justify-between gap-3 rounded-sm border border-border-subtle bg-subtle px-3 py-2.5 text-left text-xs text-text-secondary transition-colors hover:border-border-strong hover:bg-surface-hover hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <span className="flex items-center gap-2">
                <Search className="size-3.5 shrink-0 text-accent" />
                <span>
                  Search{" "}
                  <kbd className="font-mono text-text-primary">
                    {shortcutLabel}
                  </kbd>{" "}
                  or type <kbd className="font-mono text-text-primary">/</kbd>{" "}
                  for a terminal
                </span>
              </span>
              <span
                aria-hidden="true"
                className="font-mono text-text-muted transition-transform group-hover:translate-x-0.5"
              >
                →
              </span>
            </button>
          </div>
        </div>

        {/* Band 3: Full-Width Architectural Wordmark */}
        <div
          aria-hidden="true"
          className="overflow-hidden border-b border-border-subtle py-6 select-none sm:py-8"
        >
          <p className="w-full whitespace-nowrap bg-gradient-to-b from-text-primary/18 via-text-primary/8 to-transparent bg-clip-text text-center text-[clamp(2.15rem,8.1vw,7.4rem)] leading-[0.94] font-bold tracking-[-0.045em] text-transparent">
            {data.identity.fullName}
          </p>
        </div>

        {/* Band 4: Meta Strip */}
        <div className="flex flex-col gap-2 pt-6 text-xs text-text-muted sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <span>© 2026 {data.identity.fullName}</span>
            <span aria-hidden="true" className="text-border-strong">
              ·
            </span>
            <DhakaClock />
          </div>
          <p className="font-mono text-[11px] text-text-muted">
            Built with Next.js · PostgreSQL · R2
          </p>
        </div>
      </div>
    </footer>
  );
}
