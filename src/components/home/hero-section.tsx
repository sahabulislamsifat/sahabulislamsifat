"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, Check, Copy, Layers, Play, Split } from "lucide-react";
import { HeroStackIsometric } from "@/components/home/hero-stack-isometric";
import { LayerInspectorCard } from "@/components/home/layer-inspector-card";
import { Button } from "@/components/ui/button";
import type { SiteConfigPayload } from "@/lib/validations";
import { cn } from "@/lib/utils";

interface HeroSectionProps {
  siteConfig: SiteConfigPayload;
}

function splitHeadlineAccent(headline: string): {
  leading: string;
  accented: string | null;
} {
  const match = headline.match(/^(.*?)\[(.*?)\](.*)$/);
  if (!match) {
    return { leading: headline, accented: null };
  }
  return {
    leading: match[1].trim(),
    accented: `${match[2]}${match[3]}`.trim(),
  };
}

export function HeroSection({ siteConfig }: HeroSectionProps) {
  const { identity, hero, stackLayers, contact } = siteConfig;
  const [activeLayerIndex, setActiveLayerIndex] = React.useState(0);
  const [tracingIndex, setTracingIndex] = React.useState<number | null>(null);
  const [isPulledApart, setIsPulledApart] = React.useState(false);
  const [copiedEmail, setCopiedEmail] = React.useState(false);

  const traceTimersRef = React.useRef<number[]>([]);
  const copyTimerRef = React.useRef<number | null>(null);

  const clearTraceTimers = React.useCallback(() => {
    for (const timerId of traceTimersRef.current) {
      window.clearTimeout(timerId);
    }
    traceTimersRef.current = [];
  }, []);

  React.useEffect(() => {
    return () => {
      clearTraceTimers();
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, [clearTraceTimers]);

  function handleSendRequest() {
    clearTraceTimers();

    for (let i = 0; i < stackLayers.length; i++) {
      const timerId = window.setTimeout(() => {
        setTracingIndex(i);
        setActiveLayerIndex(i);
      }, i * 320);
      traceTimersRef.current.push(timerId);
    }

    const endTimerId = window.setTimeout(() => {
      setTracingIndex(null);
    }, stackLayers.length * 320 + 260);
    traceTimersRef.current.push(endTimerId);
  }

  function handleSelectLayer(index: number) {
    clearTraceTimers();
    setTracingIndex(null);
    setActiveLayerIndex(index);
  }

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

  const { leading, accented } = splitHeadlineAccent(hero.headline);
  const activeLayer = stackLayers[activeLayerIndex] ?? stackLayers[0];

  return (
    <section
      aria-label="Introduction and 6-layer architecture stack"
      className="pt-8 pb-20 lg:pt-12 lg:pb-24"
    >
      {/* Top Utility Strip */}
      <div className="mb-12 flex flex-col gap-4 border-b border-border-subtle pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="relative flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border-strong bg-surface font-mono text-xs font-semibold tracking-tight text-text-primary">
            {identity.avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={identity.avatarUrl}
                alt={identity.fullName}
                className="size-full object-cover"
              />
            ) : (
              <span>{identity.monogram}</span>
            )}
          </div>
          <div>
            <p className="text-sm font-medium tracking-tight text-text-primary">
              {identity.fullName}
            </p>
            <p className="text-xs text-text-secondary">{identity.title}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 inline-flex items-center gap-1.5 font-mono text-[11px] tracking-[0.12em] text-text-muted uppercase">
            <Layers className="size-3.5 text-accent" />
            <span>Stack trace · request, six layers</span>
          </span>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleSendRequest}
            className="font-mono text-xs"
          >
            <Play className="size-3 text-accent" />
            <span>
              {tracingIndex !== null ? "Tracing..." : "Send a request"}
            </span>
          </Button>

          <Button
            type="button"
            variant={isPulledApart ? "default" : "outline"}
            size="sm"
            aria-pressed={isPulledApart}
            onClick={() => setIsPulledApart((prev) => !prev)}
            className="font-mono text-xs"
          >
            <Split className="size-3" />
            <span>Pull apart</span>
          </Button>
        </div>
      </div>

      {/* Hero Split Grid */}
      <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-border-subtle bg-surface px-3 py-1 font-mono text-[11px] tracking-[0.12em] text-text-secondary uppercase">
            <span
              aria-hidden="true"
              className="size-2 rounded-full bg-emerald-500"
            />
            <span>Open to thoughtful collaborations</span>
          </div>

          <h1 className="text-[clamp(2.75rem,5.4vw,4.75rem)] leading-[1.02] font-bold tracking-[-0.04em] text-text-primary">
            {leading}{" "}
            {accented && (
              <span className="text-accent">{accented}</span>
            )}
          </h1>

          <p className="max-w-[62ch] text-[15.5px] leading-[1.65] text-text-secondary sm:text-[16.5px]">
            I&apos;m {identity.fullName}—a full-stack web developer based in
            Dhaka. I pair clean, interactive frontends with type-safe backends,
            building reliable digital products with purpose and craft.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Button asChild size="lg">
              <Link href="/work">
                <span>See my work</span>
                <ArrowRight className="size-4" />
              </Link>
            </Button>

            <Button
              type="button"
              variant="outline"
              size="lg"
              onClick={handleCopyEmail}
              className={cn(copiedEmail && "border-accent text-text-primary")}
            >
              {copiedEmail ? (
                <Check className="size-4 text-accent" />
              ) : (
                <Copy className="size-4 text-text-muted" />
              )}
              <span>{copiedEmail ? "Copied email" : "Email me"}</span>
            </Button>
          </div>
        </div>

        <div className="space-y-4 lg:col-span-6">
          <HeroStackIsometric
            layers={stackLayers}
            activeIndex={activeLayerIndex}
            tracingIndex={tracingIndex}
            isPulledApart={isPulledApart}
            onSelectLayer={handleSelectLayer}
          />
          <LayerInspectorCard
            layer={activeLayer}
            layerIndex={activeLayerIndex}
            totalLayers={stackLayers.length}
            isTracing={tracingIndex !== null}
          />
        </div>
      </div>
    </section>
  );
}
