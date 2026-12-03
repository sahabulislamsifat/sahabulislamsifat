"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import { useHydratedLocale } from "@/components/providers/locale-provider";
import { useMediaQuery } from "@/components/ui/portfolio-primitives";
import type { SiteConfigPayload } from "@/lib/validations";

const HeroStackIsometric = dynamic(
  () =>
    import("@/components/home/hero-stack-isometric").then(
      (module) => module.HeroStackIsometric
    ),
  { ssr: false }
);

export function DeferredHeroStack({
  layers,
}: {
  layers: SiteConfigPayload["stackLayers"];
}) {
  const sectionRef = React.useRef<HTMLDivElement>(null);
  const [nearViewport, setNearViewport] = React.useState(false);
  const isDesktop = useMediaQuery("(min-width: 1024px)");
  const { messages } = useHydratedLocale();

  React.useEffect(() => {
    const section = sectionRef.current;
    if (!section || isDesktop) return;
    if (typeof IntersectionObserver === "undefined") {
      const timer = window.setTimeout(() => setNearViewport(true), 0);
      return () => window.clearTimeout(timer);
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        setNearViewport(true);
      },
      { rootMargin: "0px" }
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, [isDesktop]);

  return (
    <div
      ref={sectionRef}
      data-slot="hero-stack-frame"
      role="group"
      aria-label={messages.hero.consoleTitle}
      className="min-h-[1026px] lg:min-h-[855px]"
    >
      {isDesktop || nearViewport ? <HeroStackIsometric layers={layers} /> : null}
    </div>
  );
}
