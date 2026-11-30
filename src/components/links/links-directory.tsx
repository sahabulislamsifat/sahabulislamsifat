"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Globe,
  Mail,
  Share2,
} from "lucide-react";
import { DhakaClock } from "@/components/chrome/dhaka-clock";
import { CopyEmailButton } from "@/components/shared/copy-email-button";
import { Button } from "@/components/ui/button";
import type { PublicProfileLink } from "@/lib/public-pages-data";
import type { SiteConfigPayload } from "@/lib/validations";
import { cn } from "@/lib/utils";

type LinkCategoryFilter = "ALL" | "Work" | "Social";

function LinkGlyph({ iconKey }: { iconKey: string }) {
  switch (iconKey) {
    case "github":
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="size-4 text-accent"
        >
          <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.4 5.4 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
          <path d="M9 18c-4.51 2-5-2-7-2" />
        </svg>
      );
    case "linkedin":
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="size-4 text-accent"
        >
          <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
          <rect width="4" height="12" x="2" y="9" />
          <circle cx="4" cy="4" r="2" />
        </svg>
      );
    case "facebook":
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="size-4 text-accent"
        >
          <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
        </svg>
      );
    case "mail":
      return <Mail className="size-4 text-accent" />;
    default:
      return <Globe className="size-4 text-accent" />;
  }
}

interface LinksDirectoryProps {
  identity: SiteConfigPayload["identity"];
  contact: SiteConfigPayload["contact"];
  siteUrl: string;
  profileLinks: PublicProfileLink[];
}

export function LinksDirectory({
  identity,
  contact,
  siteUrl,
  profileLinks,
}: LinksDirectoryProps) {
  const [filter, setFilter] = React.useState<LinkCategoryFilter>("ALL");
  const [sharedCopied, setSharedCopied] = React.useState(false);
  const shareTimerRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    return () => {
      if (shareTimerRef.current !== null) {
        window.clearTimeout(shareTimerRef.current);
      }
    };
  }, []);

  async function handleShare() {
    const shareUrl =
      typeof window !== "undefined" ? window.location.href : `${siteUrl}/links`;

    try {
      if (typeof navigator.share === "function") {
        await navigator.share({
          title: `${identity.fullName} — Links`,
          text: `${identity.fullName} (${identity.title})`,
          url: shareUrl,
        });
        return;
      }
    } catch {
      // User dismissed native share sheet or browser declined navigator.share
    }

    try {
      await navigator.clipboard.writeText(shareUrl);
      setSharedCopied(true);
      if (shareTimerRef.current !== null) {
        window.clearTimeout(shareTimerRef.current);
      }
      shareTimerRef.current = window.setTimeout(() => {
        setSharedCopied(false);
      }, 2200);
    } catch {
      // Clipboard unavailable
    }
  }

  const directoryLinks = React.useMemo(
    () => profileLinks.filter((link) => link.iconKey !== "mail"),
    [profileLinks]
  );

  const visibleLinks = React.useMemo(() => {
    if (filter === "ALL") return directoryLinks;
    return directoryLinks.filter((link) => link.category === filter);
  }, [directoryLinks, filter]);

  const filterTabs: Array<{
    value: LinkCategoryFilter;
    label: string;
    count: number;
  }> = [
    { value: "ALL", label: "All", count: directoryLinks.length },
    {
      value: "Work",
      label: "Work",
      count: directoryLinks.filter((l) => l.category === "Work").length,
    },
    {
      value: "Social",
      label: "Social",
      count: directoryLinks.filter((l) => l.category === "Social").length,
    },
  ];

  const siteHost = siteUrl.replace(/^https?:\/\//i, "");

  return (
    <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
      {/* Left Sticky Profile Card */}
      <aside className="rounded-sm border border-border-subtle bg-surface p-6 shadow-card lg:sticky lg:top-28 lg:col-span-4">
        <div className="flex items-center gap-4">
          <div className="relative flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border-strong bg-subtle font-mono text-base font-semibold tracking-tight text-text-primary">
            {identity.avatarUrl ? (
              <Image
                src={identity.avatarUrl}
                alt={identity.fullName}
                fill
                sizes="56px"
                className="object-cover"
              />
            ) : (
              <span>{identity.monogram}</span>
            )}
          </div>

          <div className="min-w-0">
            <h1 className="truncate text-lg font-bold tracking-tight text-text-primary">
              {identity.fullName}
            </h1>
            <p className="font-mono text-xs text-accent">{identity.handle}</p>
          </div>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-text-secondary">
          {identity.title}. {contact.availabilityNote}
        </p>

        <div className="mt-4 flex items-center gap-2 border-t border-border-subtle pt-4">
          <span
            aria-hidden="true"
            className="size-2 rounded-full bg-emerald-500"
          />
          <DhakaClock />
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          <CopyEmailButton
            email={contact.email}
            label="Copy email"
            copiedLabel="Copied email"
            size="sm"
            variant="default"
            className="flex-1 font-mono text-xs"
          />

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleShare}
            className="font-mono text-xs"
          >
            {sharedCopied ? (
              <Check className="size-3.5 text-accent" />
            ) : (
              <Share2 className="size-3.5 text-text-muted" />
            )}
            <span>{sharedCopied ? "Copied URL" : "Share"}</span>
          </Button>
        </div>
      </aside>

      {/* Right Column: Featured Cards + Filtered Outbound Directory */}
      <div className="space-y-6 lg:col-span-8">
        {/* Featured Highlight Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Link
            href="/"
            className="group flex flex-col justify-between rounded-sm border border-border-strong bg-surface p-5 shadow-card transition-colors hover:border-accent hover:bg-surface-hover"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[10px] tracking-[0.14em] text-accent uppercase">
                FEATURED · PORTFOLIO
              </span>
              <ArrowRight className="size-4 text-accent transition-transform group-hover:translate-x-0.5" />
            </div>

            <div className="mt-4">
              <div className="text-base font-semibold tracking-tight text-text-primary">
                Full Engineering Portfolio
              </div>
              <p className="mt-1 font-mono text-xs text-text-muted">
                {siteHost}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-text-secondary">
                Case studies, interactive stack explorer, verified timeline, and
                printable résumé.
              </p>
            </div>
          </Link>

          <div className="flex flex-col justify-between rounded-sm border border-border-strong bg-surface p-5 shadow-card">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[10px] tracking-[0.14em] text-accent uppercase">
                FEATURED · DIRECT EMAIL
              </span>
              <Mail className="size-4 text-accent" />
            </div>

            <div className="mt-4">
              <a
                href={`mailto:${contact.email}`}
                className="inline-flex items-center gap-1.5 text-base font-semibold tracking-tight text-text-primary transition-colors hover:text-accent"
              >
                <span className="break-all">{contact.email}</span>
              </a>
              <p className="mt-2 text-xs leading-relaxed text-text-secondary">
                Fastest way to reach me for software engineering roles and
                technical collaborations.
              </p>
            </div>
          </div>
        </div>

        {/* Category Filter & Directory List */}
        <div className="rounded-sm border border-border-subtle bg-surface p-5 shadow-card sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle pb-4">
            <span className="font-mono text-[11px] tracking-[0.14em] text-text-muted uppercase">
              VERIFIED PROFILES &amp; DEPLOYMENTS
            </span>

            <div
              role="group"
              aria-label="Filter links by category"
              className="flex items-center gap-1.5"
            >
              {filterTabs.map((tab) => {
                const isActive = filter === tab.value;
                return (
                  <button
                    key={tab.value}
                    type="button"
                    onClick={() => setFilter(tab.value)}
                    aria-pressed={isActive}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-sm border px-2.5 py-1 font-mono text-[11px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
                      isActive
                        ? "border-accent bg-accent-soft text-text-primary"
                        : "border-border-subtle bg-subtle text-text-secondary hover:border-border-strong hover:text-text-primary"
                    )}
                  >
                    <span>{tab.label}</span>
                    <span className="text-[10px] text-text-muted tabular-nums">
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-4 space-y-2.5">
            {visibleLinks.map((link) => (
              <a
                key={`${link.category}-${link.label}`}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-start justify-between gap-4 rounded-sm border border-border-subtle bg-subtle p-4 transition-colors hover:border-border-strong hover:bg-surface-hover"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <div className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-sm border border-border-subtle bg-surface">
                    <LinkGlyph iconKey={link.iconKey} />
                  </div>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-text-primary group-hover:text-accent">
                        {link.label}
                      </span>
                      <span className="rounded-sm border border-border-subtle bg-surface px-1.5 py-0.5 font-mono text-[10px] text-text-muted">
                        {link.category}
                      </span>
                    </div>

                    <div className="mt-0.5 truncate font-mono text-xs text-text-muted">
                      {link.handle}
                    </div>

                    <p className="mt-1.5 text-xs leading-relaxed text-text-secondary">
                      {link.description}
                    </p>
                  </div>
                </div>

                <ArrowUpRight className="mt-1 size-4 shrink-0 text-text-muted transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
