"use client";

import * as React from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  Check,
  Copy,
  ExternalLink,
  Globe,
  Mail,
  Share2,
} from "lucide-react";
import { DhakaClock } from "@/components/chrome/dhaka-clock";
import { TechBrandIcon, WhatsAppIcon } from "@/components/chrome/chrome-icons";
import { RollingNumber, usePointerTilt } from "@/components/motion/home-motion";
import { useLocale } from "@/components/providers/locale-provider";
import { GitHubPulseCard } from "@/components/shared/github-pulse-card";
import { buttonVariants } from "@/components/ui/button";
import {
  CopyButton,
  MonoLabel,
  StatusDot,
} from "@/components/ui/portfolio-primitives";
import type { GitHubSnapshot } from "@/lib/github";
import { isOptimizableImageSrc } from "@/lib/image-src";
import { pickLocalizedText } from "@/lib/i18n/localize";
import type { PublicProfileLink } from "@/lib/public-pages-data";
import { cn } from "@/lib/utils";

interface LinksDirectoryProps {
  identity: {
    fullName: string;
    handle: string;
    monogram: string;
    title: string;
    titleBn?: string | null;
    location: string;
    locationBn?: string | null;
    timezone: string;
    avatarUrl?: string | null;
    philosophy: string;
    statusLabel: string;
    statusLabelBn?: string | null;
  };
  contact: {
    email: string;
    whatsappNumber: string;
    whatsappUrl: string;
    availabilityNote: string;
    availabilityNoteBn?: string | null;
  };
  siteUrl: string;
  profileLinks: PublicProfileLink[];
  visitorCount: number;
  githubSnapshot?: GitHubSnapshot | null;
}

function GithubGlyph({ className = "size-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
    </svg>
  );
}

function LinkedinGlyph({ className = "size-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M19 3A2 2 0 0 1 21 5v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z" />
    </svg>
  );
}

function ChannelIcon({
  iconKey,
  className = "size-4",
}: {
  iconKey: string;
  className?: string;
}) {
  const brandName =
    iconKey.toLowerCase() === "github"
      ? "GitHub"
      : iconKey.toLowerCase() === "linkedin"
        ? "LinkedIn"
        : iconKey.toLowerCase() === "facebook"
          ? "Facebook"
          : null;
  if (brandName) {
    return <TechBrandIcon name={brandName} size={18} className={className} />;
  }

  switch (iconKey.toLowerCase()) {
    case "mail":
    case "email":
      return <Mail className={className} aria-hidden="true" />;
    case "github":
      return <GithubGlyph className={className} />;
    case "linkedin":
      return <LinkedinGlyph className={className} />;
    case "whatsapp":
      return <WhatsAppIcon className={className} />;
    case "share":
    case "facebook":
    case "social":
      return <Share2 className={className} aria-hidden="true" />;
    case "globe":
    case "web":
      return <Globe className={className} aria-hidden="true" />;
    default:
      return <ExternalLink className={className} aria-hidden="true" />;
  }
}

function getCopyableTarget(link: PublicProfileLink): string {
  if (link.url.toLowerCase().startsWith("mailto:")) {
    return link.url.slice(7);
  }
  return link.url;
}

function localizeLinkCategory(
  category: string,
  messages: ReturnType<typeof useLocale>["messages"]
): string {
  const lower = category.trim().toLowerCase();
  if (lower === "work") return messages.linksPage.work;
  if (lower === "social") return messages.linksPage.social;
  return category;
}

function FeaturedLinkTile({ link }: { link: PublicProfileLink }) {
  const { locale, messages } = useLocale();
  const tilt = usePointerTilt<HTMLDivElement>();
  const isMailto = link.url.toLowerCase().startsWith("mailto:");
  const label = pickLocalizedText(locale, link.label, link.labelBn);
  const description = pickLocalizedText(
    locale,
    link.description,
    link.descriptionBn
  );

  return (
    <div
      data-slot="link-tile"
      data-interactive-surface=""
      data-reveal=""
      {...tilt}
    >
      <div aria-hidden="true" data-tile-light="" />

      <div
        data-tile-face=""
        className="flex items-center justify-between gap-2"
      >
        <span className="flex size-10 items-center justify-center rounded-xs border border-line bg-surface-raised text-foreground">
          <ChannelIcon iconKey={link.iconKey} className="size-4" />
        </span>
        <ArrowUpRight
          data-tile-arrow=""
          className="size-4 text-muted-foreground"
          aria-hidden="true"
        />
      </div>

      <div data-tile-face="" className="mt-auto pt-6">
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="text-[16px] font-semibold tracking-[-0.015em] text-foreground">
            <a
              href={link.url}
              target={isMailto ? undefined : "_blank"}
              rel={isMailto ? undefined : "noopener noreferrer"}
              className="after:absolute after:inset-0 focus:outline-none"
            >
              {label}
            </a>
          </h3>
          <MonoLabel tone="accent">
            {localizeLinkCategory(link.category, messages)}
          </MonoLabel>
        </div>

        <p className="mt-1 truncate font-mono text-[12px] text-primary-text">
          {link.handle}
        </p>
        <p className="mt-2 line-clamp-2 text-[13px] leading-[1.55] text-muted-foreground">
          {description}
        </p>
      </div>
    </div>
  );
}

/**
 * Interactive Links hub:
 * - Sticky tilted calling card with avatar (or monogram), live Dhaka clock, Copy email & Share
 * - Physical depth Featured tiles ("Good places to start")
 * - Sticky frosted filter strip (All / Work / Social) + link rows with copy actions
 */
export function LinksDirectory({
  identity,
  contact,
  siteUrl,
  profileLinks,
  visitorCount,
  githubSnapshot = null,
}: LinksDirectoryProps) {
  const { locale, messages } = useLocale();
  const isBn = locale === "bn";
  const profileTilt = usePointerTilt<HTMLDivElement>();
  const [selectedCategory, setSelectedCategory] = React.useState<string>("All");
  const [copiedId, setCopiedId] = React.useState<string | null>(null);
  const [toastMessage, setToastMessage] = React.useState<string | null>(null);
  const toastTimerRef = React.useRef<number | null>(null);

  const avatarUrl = identity.avatarUrl ?? null;

  const categories = React.useMemo(() => {
    const distinct = Array.from(
      new Set(profileLinks.map((item) => item.category).filter(Boolean))
    );
    return ["All", ...distinct];
  }, [profileLinks]);

  const featuredLinks = React.useMemo(
    () => profileLinks.filter((item) => item.featured),
    [profileLinks]
  );

  const filteredLinks = React.useMemo(() => {
    if (selectedCategory === "All") return profileLinks;
    return profileLinks.filter((item) => item.category === selectedCategory);
  }, [profileLinks, selectedCategory]);

  React.useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const showToast = React.useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
      setCopiedId(null);
    }, 2000);
  }, []);

  const handleCopyValue = React.useCallback(
    async (id: string, value: string, label: string) => {
      try {
        await navigator.clipboard.writeText(value);
        setCopiedId(id);
        showToast(isBn ? `কপি হয়েছে: ${label}` : `Copied ${label}`);
      } catch {
        showToast(
          isBn
            ? "এই ব্রাউজারে ক্লিপবোর্ড পাওয়া যায়নি"
            : "Clipboard unavailable in this context"
        );
      }
    },
    [isBn, showToast]
  );

  const handleShareHub = React.useCallback(async () => {
    const shareUrl = `${siteUrl.replace(/\/$/, "")}/links`;
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({
          title: `${identity.fullName} · ${isBn ? "লিংকসমূহ" : "Links"}`,
          text: isBn
            ? identity.titleBn?.trim() || messages.hero.defaultTitle
            : identity.title,
          url: shareUrl,
        });
        return;
      } catch {
        // Fall through to clipboard copy if user dismisses native share sheet
      }
    }
    await handleCopyValue(
      "share-hub",
      shareUrl,
      isBn ? "লিংকস পেজের URL" : "Links page URL"
    );
  }, [
    handleCopyValue,
    identity.fullName,
    identity.title,
    identity.titleBn,
    isBn,
    messages.hero.defaultTitle,
    siteUrl,
  ]);

  return (
    <>
      <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)] lg:gap-12">
        {/* Left Sticky Calling Card */}
        <aside className="lg:sticky lg:top-[calc(var(--dock-space-top)+16px)]">
          <div
            data-slot="links-profile"
            data-interactive-surface=""
            data-reveal=""
            {...profileTilt}
          >
            <div aria-hidden="true" data-card-back="2" />
            <div aria-hidden="true" data-card-back="1" />

            <div data-slot="links-card">
              <div aria-hidden="true" data-card-light="" />

              <div
                data-depth=""
                className="flex items-start justify-between gap-4"
              >
                {avatarUrl ? (
                  isOptimizableImageSrc(avatarUrl) ? (
                    <Image
                      src={avatarUrl}
                      alt={identity.fullName}
                      width={72}
                      height={72}
                      sizes="72px"
                      quality={75}
                      priority
                      className="size-[72px] shrink-0 overflow-hidden rounded-xs bg-transparent object-cover object-top"
                    />
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={avatarUrl}
                      alt={identity.fullName}
                      width={72}
                      height={72}
                      className="size-[72px] shrink-0 overflow-hidden rounded-xs bg-transparent object-cover object-top"
                    />
                  )
                ) : (
                  <div
                    aria-hidden="true"
                    className="flex size-[72px] shrink-0 items-center justify-center rounded-xs bg-foreground font-mono text-lg font-semibold tracking-wider text-background"
                  >
                    {identity.monogram}
                  </div>
                )}

                <span className="inline-flex items-center gap-2 rounded-xs border border-line bg-surface-raised px-2.5 py-1 font-mono text-[11px] uppercase tracking-[0.11em] text-ink-soft">
                  <StatusDot />
                  <span>{messages.linksPage.available}</span>
                </span>
              </div>

              <div data-depth="" className="mt-5">
                <h2 className="m-0 text-title font-semibold tracking-[-0.025em] text-foreground">
                  {identity.fullName}
                </h2>
                <p className="mt-1 font-mono text-[12px] text-primary-text [overflow-wrap:anywhere]">
                  {identity.handle}
                </p>
                <p className="mt-3 text-[14px] leading-[1.6] text-ink-soft">
                  {pickLocalizedText(
                    locale,
                    identity.title,
                    identity.titleBn || (isBn ? messages.hero.defaultTitle : null)
                  )}
                  .{" "}
                  {pickLocalizedText(
                    locale,
                    contact.availabilityNote,
                    contact.availabilityNoteBn
                  )}
                </p>
              </div>

              <dl className="mt-5 space-y-2 border-t border-line pt-4 font-mono text-[12px]">
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">
                    {isBn ? "অবস্থান" : "Base"}
                  </dt>
                  <dd className="text-foreground">
                    {pickLocalizedText(
                      locale,
                      `${identity.location} · Rangpur Roots`,
                      identity.locationBn
                        ? `${identity.locationBn} · রংপুর`
                        : "ঢাকা, বাংলাদেশ · রংপুর"
                    )}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">
                    {isBn ? "স্থানীয় সময়" : "Local time"}
                  </dt>
                  <dd className="text-foreground">
                    <DhakaClock className="text-foreground" />
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">
                    {isBn ? "বর্তমান ব্যস্ততা" : "Focus"}
                  </dt>
                  <dd className="min-w-0 text-right text-ink-soft [overflow-wrap:anywhere]">
                    {pickLocalizedText(
                      locale,
                      identity.statusLabel,
                      identity.statusLabelBn ||
                        (isBn ? messages.hero.defaultStatus : null)
                    )}
                  </dd>
                </div>
              </dl>

              <div className="mt-6 flex flex-wrap items-center gap-2.5 [&_button]:max-lg:min-h-11">
                <CopyButton
                  value={contact.email}
                  label={messages.linksPage.copyEmail}
                  copiedLabel={messages.hero.copiedEmail}
                  announcement={messages.contact.copied}
                  variant="ink"
                  size="sm"
                  onCopied={() => showToast(messages.linksPage.emailCopiedToast)}
                />

                <button
                  type="button"
                  onClick={() => void handleShareHub()}
                  className={cn(buttonVariants({ variant: "outline", size: "sm" }), "max-lg:min-h-11")}
                >
                  <Share2 className="size-3.5" aria-hidden="true" />
                  <span>{messages.linksPage.shareCard}</span>
                </button>
              </div>
            </div>
          </div>
        </aside>

        {/* Right Directory Column */}
        <div className="min-w-0 space-y-10">
          {featuredLinks.length > 0 ? (
            <section aria-labelledby="links-featured-heading">
              <div className="flex items-baseline justify-between gap-4">
                <MonoLabel id="links-featured-heading" tone="muted">
                  {messages.linksPage.goodPlaces}
                </MonoLabel>
                <MonoLabel tone="accent" data-numeric="">
                  {String(featuredLinks.length).padStart(2, "0")}{" "}
                  {isBn ? "প্রধান" : "featured"}
                </MonoLabel>
              </div>

              <div className="mt-3.5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {featuredLinks.map((link) => (
                  <FeaturedLinkTile key={link.url} link={link} />
                ))}
              </div>
            </section>
          ) : null}

          <section aria-labelledby="links-all-heading">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div
                data-slot="links-filter-bar"
                role="tablist"
                aria-label="Filter links by category"
                className="flex max-w-full flex-nowrap items-center gap-1 overflow-x-auto no-scrollbar rounded-sm border border-line bg-surface-translucent p-1 shadow-raised backdrop-blur-xl"
              >
                {categories.map((category) => {
                  const active = selectedCategory === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setSelectedCategory(category)}
                      className={cn(
                        "relative inline-flex min-h-11 shrink-0 items-center whitespace-nowrap rounded-xs px-3.5 font-mono text-[11px] uppercase tracking-[0.11em] transition-colors",
                        active
                          ? "text-primary-foreground"
                          : "text-muted-foreground hover:text-foreground"
                      )}
                    >
                      {active ? (
                        <motion.span
                          layoutId="links-filter-pill"
                          aria-hidden="true"
                          transition={{
                            type: "spring",
                            stiffness: 420,
                            damping: 32,
                          }}
                          className="absolute inset-0 rounded-xs bg-foreground shadow-sm"
                        />
                      ) : null}
                      <span
                        className={cn(
                          "relative z-10",
                          active && "text-background"
                        )}
                      >
                        {category === "All"
                          ? messages.linksPage.all
                          : category.toLowerCase() === "work"
                            ? messages.linksPage.work
                            : category.toLowerCase() === "social"
                              ? messages.linksPage.social
                              : category}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div
                id="links-all-heading"
                className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground"
              >
                <RollingNumber value={filteredLinks.length} pad={2} />
                <span>
                  {isBn
                    ? "টি মাধ্যম"
                    : filteredLinks.length === 1
                      ? "channel"
                      : "channels"}
                </span>
              </div>
            </div>

            <ul
              className="mt-5 space-y-3"
              aria-label={isBn ? "যোগাযোগের লিংকসমূহ" : "Outbound links"}
            >
              {filteredLinks.map((link) => {
                const isMailto = link.url.toLowerCase().startsWith("mailto:");
                const copyValue = getCopyableTarget(link);
                const isCopied = copiedId === link.url;
                const label = pickLocalizedText(locale, link.label, link.labelBn);
                const description = pickLocalizedText(
                  locale,
                  link.description,
                  link.descriptionBn
                );

                return (
                  <li
                    key={link.url}
                    data-slot="link-row"
                    data-interactive-surface=""
                    data-reveal=""
                  >
                    <span className="flex size-11 items-center justify-center rounded-sm border border-line bg-surface-raised text-foreground">
                      <ChannelIcon iconKey={link.iconKey} className="size-4" />
                    </span>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <a
                          data-slot="link-item"
                          href={link.url}
                          target={isMailto ? undefined : "_blank"}
                          rel={isMailto ? undefined : "noopener noreferrer"}
                          className="text-[15px] font-semibold tracking-[-0.015em] text-foreground after:absolute after:inset-0 focus:outline-none"
                        >
                          {label}
                        </a>
                        <span className="font-mono text-[10.5px] uppercase tracking-[0.11em] text-muted-foreground">
                          {localizeLinkCategory(link.category, messages)}
                        </span>
                      </div>

                      <p className="mt-0.5 font-mono text-[12px] text-primary-text [overflow-wrap:anywhere]">
                        {link.handle}
                      </p>
                      <p className="mt-1 text-[13px] text-muted-foreground [overflow-wrap:anywhere]">
                        {description}
                      </p>
                    </div>

                    <div className="relative z-10 flex items-center gap-1.5">
                      <button
                        type="button"
                        aria-label={
                          isBn
                            ? `${label} কপি করুন (${copyValue})`
                            : `Copy ${label} (${copyValue})`
                        }
                        onClick={() =>
                          void handleCopyValue(link.url, copyValue, label)
                        }
                        className={cn(
                          buttonVariants({ variant: "ghost", size: "icon-sm" }),
                          "min-h-11 min-w-11 text-muted-foreground hover:text-foreground"
                        )}
                      >
                        {isCopied ? (
                          <Check
                            className="size-3.5 text-primary-text"
                            aria-hidden="true"
                          />
                        ) : (
                          <Copy className="size-3.5" aria-hidden="true" />
                        )}
                      </button>

                      <ArrowUpRight
                        data-row-arrow=""
                        className="size-4 text-muted-foreground"
                        aria-hidden="true"
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>

          <div className="rounded-xs border border-line bg-surface-solid px-3 py-2 font-mono text-[11px] text-muted-foreground">
            <span>{messages.linksPage.visitorCount}</span>
            <span className="float-right tabular-nums text-primary-text">{new Intl.NumberFormat(isBn ? "bn-BD" : "en-US").format(visitorCount)}</span>
          </div>

          {githubSnapshot ? (
            <GitHubPulseCard snapshot={githubSnapshot} />
          ) : null}
        </div>
      </div>

      {/* Floating Copy Toast */}
      <div
        role="status"
        aria-live="polite"
        className={cn(
          "pointer-events-none fixed bottom-20 left-1/2 z-50 -translate-x-1/2 transition-all duration-200 ease-trace md:bottom-8",
          toastMessage
            ? "translate-y-0 opacity-100"
            : "translate-y-2 opacity-0"
        )}
      >
        {toastMessage ? (
          <div className="inline-flex items-center gap-2 rounded-sm border border-line-strong bg-foreground px-4 py-2 font-mono text-[12px] text-background shadow-surface">
            <Check className="size-3.5" aria-hidden="true" />
            <span>{toastMessage}</span>
          </div>
        ) : null}
      </div>
    </>
  );
}
