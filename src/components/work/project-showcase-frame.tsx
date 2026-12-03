"use client";

import * as React from "react";
import Image from "next/image";
import { Building2, Globe, Lock, ShieldCheck, Sparkles, Terminal } from "lucide-react";
import { usePointerFine, usePrefersReducedMotion } from "@/components/motion/home-motion";
import { useLocale } from "@/components/providers/locale-provider";
import type { PreviewVariant } from "@/lib/project-meta";
import { cn } from "@/lib/utils";

const ANTICYBER_EDITIONS = [
  { id: "EX-01", label: "Solar Stride", glow: "#f59e0b" },
  { id: "EX-02", label: "Amethyst", glow: "#a855f7" },
  { id: "EX-03", label: "Luminous", glow: "#38bdf8" },
  { id: "EX-04", label: "Emerald", glow: "#10b981" },
] as const;

type TenantRole = "Super Admin" | "Admin" | "Merchant";

const TENANT_ROLE_VIEWS: Record<
  TenantRole,
  {
    roleBn: string;
    host: string;
    metricLabel: string;
    metricLabelBn: string;
    metricValue: string;
    metricValueBn?: string;
    items: ReadonlyArray<{
      label: string;
      labelBn: string;
      state: string;
      stateBn: string;
      accent?: boolean;
    }>;
  }
> = {
  Merchant: {
    roleBn: "মার্চেন্ট",
    host: "bids.dhakaestates.tld",
    metricLabel: "Live Auction Lot #408",
    metricLabelBn: "লাইভ নিলাম লট #408",
    metricValue: "$432,500",
    items: [
      {
        label: "Custom domain TLS + host routing",
        labelBn: "কাস্টম ডোমেইন TLS + হোস্ট রাউটিং",
        state: "Active",
        stateBn: "সক্রিয়",
        accent: true,
      },
      {
        label: "Live bid stream (14 verified bidders)",
        labelBn: "লাইভ বিড স্ট্রিম (১৪ যাচাইকৃত বিডার)",
        state: "00:18:42",
        stateBn: "00:18:42",
      },
      {
        label: "Tenant row-level isolation check",
        labelBn: "টেন্যান্ট রো-লেভেল আইসোলেশন যাচাই",
        state: "Scoped",
        stateBn: "সুরক্ষিত",
      },
    ],
  },
  Admin: {
    roleBn: "অ্যাডমিন",
    host: "ops.auction-core.internal",
    metricLabel: "Active Storefronts",
    metricLabelBn: "সক্রিয় স্টোরফ্রন্ট",
    metricValue: "28 Tenants",
    metricValueBn: "২৮ টেন্যান্ট",
    items: [
      {
        label: "Bidder KYC & reserve threshold",
        labelBn: "বিডার KYC ও রিজার্ভ সীমা",
        state: "Verified",
        stateBn: "যাচাইকৃত",
        accent: true,
      },
      {
        label: "Scheduled settlement batch",
        labelBn: "নির্ধারিত সেটেলমেন্ট ব্যাচ",
        state: "Queued",
        stateBn: "অপেক্ষমাণ",
      },
      {
        label: "Cross-tenant read boundary",
        labelBn: "ক্রস-টেন্যান্ট রিড সীমা",
        state: "Locked",
        stateBn: "লকড",
      },
    ],
  },
  "Super Admin": {
    roleBn: "সুপার অ্যাডমিন",
    host: "root.platform.internal",
    metricLabel: "Cluster SLA",
    metricLabelBn: "ক্লাস্টার SLA",
    metricValue: "99.98%",
    items: [
      {
        label: "Subscription billing + plan entitlements",
        labelBn: "সাবস্ক্রিপশন বিলিং ও প্ল্যান অ্যাক্সেস",
        state: "Enforced",
        stateBn: "কার্যকর",
        accent: true,
      },
      {
        label: "Custom CNAME verification worker",
        labelBn: "কাস্টম CNAME ভেরিফিকেশন ওয়ার্কার",
        state: "Healthy",
        stateBn: "সচল",
      },
      {
        label: "Audit trail & schema partitioning",
        labelBn: "অডিট ট্রেইল ও স্কিমা পার্টিশনিং",
        state: "Strict",
        stateBn: "কঠোর",
      },
    ],
  },
};

function hostLabelForProject(
  slug: string,
  liveUrl: string | null,
  variant: PreviewVariant
): string {
  if (liveUrl) {
    try {
      return new URL(liveUrl).hostname.replace(/^www\./, "");
    } catch {
      // Ignore malformed url
    }
  }
  if (variant === "bidding" || slug.includes("bidding")) {
    return "tenant.auction-saas.internal";
  }
  return `${slug}.vercel.app`;
}

export interface ProjectShowcaseFrameProps {
  slug: string;
  title: string;
  previewVariant: PreviewVariant;
  liveUrl: string | null;
  visualUrl: string | null;
  techStack?: string[];
  altText?: string | null;
  priority?: boolean;
  depth?: "card" | "hero";
  className?: string;
}

/**
 * Architectural 16:10 project showcase stage rendering R2 or captured local
 * previews with inner-only image motion, micro-UI status strips,
 * and an interactive Multi-Tenant SaaS Console fallback when no image exists.
 */
export function ProjectShowcaseFrame({
  slug,
  title,
  previewVariant,
  liveUrl,
  visualUrl,
  techStack,
  altText,
  priority = false,
  depth = "card",
  className,
}: ProjectShowcaseFrameProps) {
  const { locale } = useLocale();
  const isBn = locale === "bn";
  const pointerFine = usePointerFine();
  const reduceMotion = usePrefersReducedMotion();
  const frameRef = React.useRef<HTMLDivElement>(null);

  const [editionIdx, setEditionIdx] = React.useState(0);
  const [tenantRole, setTenantRole] = React.useState<TenantRole>("Merchant");
  const [imgFailedUrl, setImgFailedUrl] = React.useState<string | null>(null);

  const isAnticyber = slug === "anticyber";
  const activeEdition = ANTICYBER_EDITIONS[editionIdx] ?? ANTICYBER_EDITIONS[0];
  const hostLabel = hostLabelForProject(slug, liveUrl, previewVariant);
  const renderImage = Boolean(visualUrl && imgFailedUrl !== visualUrl);
  const tenantView = TENANT_ROLE_VIEWS[tenantRole];

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!pointerFine || reduceMotion || event.pointerType !== "mouse") return;
    const el = frameRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    el.style.setProperty("--stage-x", `${x.toFixed(1)}%`);
    el.style.setProperty("--stage-y", `${y.toFixed(1)}%`);
  };

  return (
    <div
      ref={frameRef}
      data-slot="project-poster"
      data-interactive-surface=""
      data-reveal=""
      data-revealed="true"
      onPointerMove={handlePointerMove}
      className={cn(
        "group/stage relative flex w-full flex-col overflow-hidden rounded-xs border border-line-strong/80 bg-[#0d0e11] text-white shadow-raised",
        renderImage ? "aspect-[16/10]" : "min-h-[268px] sm:aspect-[16/10]",
        depth === "hero" && "shadow-surface",
        className
      )}
    >
      {/* Subtle 8px architectural corner ticks */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-1 left-1 z-20 size-2 border-t border-l border-white/25"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-1 right-1 z-20 size-2 border-t border-r border-white/25"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-1 left-1 z-20 size-2 border-b border-l border-white/25"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-1 bottom-1 z-20 size-2 border-r border-b border-white/25"
      />

      {/* Compact Top Architectural Frame Bar */}
      <div className="relative z-10 flex h-8 shrink-0 items-center justify-between gap-3 border-b border-white/10 bg-[#12141a]/95 px-3 font-mono text-[10.5px] tracking-[0.04em] text-zinc-300">
        <div className="flex min-w-0 items-center gap-2">
          <span aria-hidden="true" className="flex items-center gap-1">
            <span className="size-1.5 rounded-full bg-emerald-400/45 transition-[background-color,scale] duration-300 motion-safe:group-hover/stage:scale-125 group-hover/stage:bg-emerald-300" />
            <span className="size-1.5 rounded-full bg-amber-300/35 transition-[background-color,scale] duration-300 group-hover/stage:bg-amber-200" />
            <span className="size-1.5 rounded-full bg-rose-300/30 transition-[background-color,scale] duration-300 group-hover/stage:bg-rose-200" />
          </span>
          {!liveUrl ? (
            <Lock className="size-3 shrink-0 text-zinc-400" aria-hidden="true" />
          ) : (
            <Globe className="size-3 shrink-0 text-sky-400" aria-hidden="true" />
          )}
          <span className="truncate text-zinc-200">{hostLabel}</span>
        </div>

      </div>

      {/* Main Visual Stage */}
      <div
        className={cn(
          "relative min-h-0 flex-1 overflow-hidden bg-muted/35",
          !renderImage && "flex flex-col"
        )}
      >
        {/* Cursor-reactive specular sweep (pointer-fine desktop only) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 opacity-0 transition-opacity duration-300 pointer-fine:group-hover/stage:opacity-100"
          style={{
            background:
              "radial-gradient(380px circle at var(--stage-x, 50%) var(--stage-y, 40%), rgb(255 255 255 / 0.08), transparent 60%)",
          }}
        />

        {renderImage ? (
          <>
            <Image
              src={visualUrl!}
              alt={altText || `${title} production interface showcase`}
              fill
              priority={priority}
              quality={80}
              unoptimized={visualUrl!.startsWith("https://")}
              onError={() => setImgFailedUrl(visualUrl)}
              sizes={
                depth === "hero"
                  ? "(max-width: 768px) 100vw, 1120px"
                  : "(max-width: 768px) 100vw, (max-width: 1200px) 55vw, 620px"
              }
              className="rounded-xs object-cover object-top transition-transform duration-500 ease-out motion-safe:group-hover/stage:scale-[1.02]"
            />

            {/* Interactive Anticyber Edition Glow Tint */}
            {isAnticyber ? (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-[5] transition-colors duration-500"
                style={{
                  background: `radial-gradient(60% 55% at 50% 65%, color-mix(in srgb, ${activeEdition.glow} 22%, transparent), transparent 72%)`,
                }}
              />
            ) : null}

            {/* Bottom Contrast Vignette for Overlay Strip */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 z-[6] h-20 bg-gradient-to-t from-black/88 via-black/48 to-transparent"
            />
          </>
        ) : (
          /* High-craft Multi-Tenant Auction & Storefront SaaS Console (Fallback / Private Case Study) */
          <div className="relative flex flex-1 flex-col justify-between bg-[radial-gradient(circle_at_80%_15%,color-mix(in_srgb,var(--theme-accent)_16%,transparent),transparent_55%),#0b0d12] p-3.5 sm:p-5">
            <div className="relative z-[3] flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2.5">
              <div className="flex items-center gap-2">
                <Building2 className="size-4 text-sky-400" aria-hidden="true" />
                <span className="font-mono text-[11px] font-medium text-zinc-100">
                  {tenantView.host}
                </span>
              </div>

              <div
                role="tablist"
                aria-label={
                  isBn
                    ? "মাল্টি-টেন্যান্ট রোল কাঠামো"
                    : "Multi-tenant role hierarchy"
                }
                className="flex items-center gap-1 rounded-xs border border-white/10 bg-white/5 p-0.5"
              >
                {(["Merchant", "Admin", "Super Admin"] as const).map((role) => {
                  const selected = tenantRole === role;
                  return (
                    <button
                      key={role}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => setTenantRole(role)}
                      className={cn(
                        "relative z-[3] cursor-pointer rounded-xs px-2 py-1 font-mono text-[10px] transition-colors",
                        selected
                          ? "bg-sky-500 text-slate-950 font-semibold"
                          : "text-zinc-300 hover:bg-white/10 hover:text-white"
                      )}
                    >
                      {isBn ? TENANT_ROLE_VIEWS[role].roleBn : role}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="my-auto grid grid-cols-1 gap-2.5 py-2.5 sm:grid-cols-[1.15fr_1fr]">
              <div className="flex flex-col justify-between rounded-sm border border-white/10 bg-white/[0.04] p-3">
                <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-zinc-400">
                  {isBn ? tenantView.metricLabelBn : tenantView.metricLabel}
                </span>
                <div className="mt-1.5 flex items-baseline justify-between gap-2">
                  <span className="font-mono text-xl font-semibold tracking-tight text-white sm:text-2xl">
                    {isBn
                      ? (tenantView.metricValueBn ?? tenantView.metricValue)
                      : tenantView.metricValue}
                  </span>
                </div>
                <div className="mt-2.5 flex gap-1.5">
                  <span className="h-1.5 flex-1 rounded-xs bg-sky-400/75" />
                  <span className="h-1.5 flex-1 rounded-xs bg-sky-400/45" />
                  <span className="h-1.5 flex-1 rounded-xs bg-white/15" />
                </div>
              </div>

              <div className="grid gap-1.5">
                {tenantView.items.map((item) => (
                  <div
                    key={item.label}
                    className="flex items-center justify-between gap-2 rounded-xs border border-white/8 bg-white/[0.03] px-2.5 py-1.5 text-[11px]"
                  >
                    <span className="truncate text-zinc-300">
                      {isBn ? item.labelBn : item.label}
                    </span>
                    <span
                      className={cn(
                        "shrink-0 rounded-xs px-1.5 py-0.5 font-mono text-[9.5px]",
                        item.accent
                          ? "bg-sky-500/20 text-sky-300"
                          : "bg-white/8 text-zinc-300"
                      )}
                    >
                      {isBn ? item.stateBn : item.state}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Bottom-Edge Interactive Micro-UI Strip */}
        <div
          className={cn(
            "z-20 flex flex-wrap items-center justify-between gap-2 px-3 sm:px-4",
            renderImage
              ? "absolute inset-x-0 bottom-0 min-h-10 pb-2"
              : "relative shrink-0 border-t border-white/10 bg-[#0d1017]/95 py-2"
          )}
        >
          {isAnticyber ? (
            <div className="flex min-w-0 flex-wrap items-center gap-1.5">
              {ANTICYBER_EDITIONS.map((edition, idx) => {
                const active = editionIdx === idx;
                return (
                  <button
                    key={edition.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setEditionIdx(idx)}
                    className={cn(
                      "relative z-10 inline-flex cursor-pointer items-center gap-1.5 rounded-xs border px-2 py-0.5 font-mono text-[10px] transition-colors",
                      active
                        ? "border-white/55 bg-[#090b10]/95 text-[#ffffff] shadow-sm"
                        : "border-white/20 bg-[#090b10]/90 text-[#e4e4e7] hover:border-white/40 hover:text-[#ffffff]"
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className="size-1.5 rounded-full"
                      style={{ backgroundColor: edition.glow }}
                    />
                    <span className="text-inherit">{edition.id}</span>
                    <span className="hidden sm:inline text-[#d4d4d8]">
                      {edition.label}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : slug === "fly-with-safety" ? (
            <div className="flex min-w-0 flex-wrap items-center gap-1.5 font-mono text-[10px]">
              <span className="inline-flex items-center gap-1 rounded-xs border border-white/20 bg-[#090b10]/95 px-2 py-0.5 text-[#f4f4f5]">
                <ShieldCheck className="size-3 text-sky-400" aria-hidden="true" />
                <span>{isBn ? "৪-স্তরের RBAC" : "4-Tier RBAC"}</span>
              </span>
              <span className="rounded-xs border border-white/20 bg-[#090b10]/95 px-2 py-0.5 text-[#f4f4f5]">
                TOTP MFA
              </span>
              <span className="rounded-xs border border-emerald-400/35 bg-[#042f24]/95 px-2 py-0.5 text-emerald-200">
                SSLCommerz
              </span>
            </div>
          ) : slug === "desitudio" ? (
            <div className="flex min-w-0 flex-wrap items-center gap-1.5 font-mono text-[10px]">
              <span className="inline-flex items-center gap-1 rounded-xs border border-white/20 bg-[#090b10]/95 px-2 py-0.5 text-[#f4f4f5]">
                <Sparkles className="size-3 text-sky-400" aria-hidden="true" />
                <span>{isBn ? "স্টুডিও ইন্টারফেস" : "Editorial Studio UI"}</span>
              </span>
              <span className="rounded-xs border border-white/20 bg-[#090b10]/95 px-2 py-0.5 text-[#f4f4f5]">
                {isBn ? "PostgreSQL এপিআই" : "PostgreSQL Brief API"}
              </span>
            </div>
          ) : slug === "solobids" ? (
            <div className="flex min-w-0 flex-wrap items-center gap-1.5 font-mono text-[10px]">
              <span className="inline-flex items-center gap-1 rounded-xs border border-white/20 bg-[#090b10]/95 px-2 py-0.5 text-[#f4f4f5]">
                <Terminal className="size-3 text-sky-400" aria-hidden="true" />
                <span>{isBn ? "ইন্টারঅ্যাক্টিভ বিডিং" : "Interactive Bids"}</span>
              </span>
              <span className="rounded-xs border border-white/20 bg-[#090b10]/95 px-2 py-0.5 text-[#f4f4f5]">
                {isBn ? "রোল ড্যাশবোর্ড" : "Role Dashboards"}
              </span>
            </div>
          ) : techStack && techStack.length > 0 ? (
            <div className="flex min-w-0 flex-wrap items-center gap-1.5 font-mono text-[10px]">
              {techStack.slice(0, 3).map((item) => (
                <span
                  key={item}
                  className="rounded-xs border border-white/20 bg-[#090b10]/95 px-2 py-0.5 text-[#f4f4f5]"
                >
                  {item}
                </span>
              ))}
            </div>
          ) : (
            <div className="flex min-w-0 flex-wrap items-center gap-1.5 font-mono text-[10px]">
              <span className="rounded-xs border border-white/20 bg-[#090b10]/95 px-2 py-0.5 text-[#f4f4f5]">
                {isBn ? "কাস্টম ডোমেইন আইসোলেশন" : "Custom Domain Isolation"}
              </span>
              <span className="rounded-xs border border-white/20 bg-[#090b10]/95 px-2 py-0.5 text-[#f4f4f5]">
                {isBn ? "সাবস্ক্রিপশন RBAC" : "Subscription RBAC"}
              </span>
            </div>
          )}

          <span className="hidden shrink-0 font-mono text-[9.5px] uppercase tracking-[0.12em] text-zinc-300/90 md:inline">
            {isBn
              ? renderImage
                ? "প্রজেক্ট প্রিভিউ"
                : "ইন্টারঅ্যাক্টিভ কনসোল"
              : renderImage
                ? "Project Preview"
                : "Interactive Console"}
          </span>
        </div>
      </div>
    </div>
  );
}
