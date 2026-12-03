"use client";

import { HeroStackIsometric } from "@/components/home/hero-stack-isometric";
import { useHydratedLocale } from "@/components/providers/locale-provider";
import type { SiteConfigPayload } from "@/lib/validations";

export function DeferredHeroStack({
  layers,
}: {
  layers: SiteConfigPayload["stackLayers"];
}) {
  const { messages } = useHydratedLocale();

  return (
    <div
      data-slot="hero-stack-frame"
      role="group"
      aria-label={messages.hero.consoleTitle}
      className="min-h-[1026px] lg:min-h-[855px]"
    >
      <HeroStackIsometric layers={layers} />
    </div>
  );
}
