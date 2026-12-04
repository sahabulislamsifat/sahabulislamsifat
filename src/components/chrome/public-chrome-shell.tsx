"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import { FloatingPillNav } from "@/components/chrome/floating-pill-nav";
import { PageViewBeacon } from "@/components/chrome/page-view-beacon";
import { RouteTransition } from "@/components/chrome/route-transition";
import { SiteFooter } from "@/components/chrome/site-footer";
import { XrayEasterEgg } from "@/components/chrome/xray";
import { InteractiveSurfaceLayer } from "@/components/shared/interactive-surface-layer";
import type { ChromeData } from "@/lib/chrome-data";

const CommandPalette = dynamic(
  () =>
    import("@/components/chrome/command-palette").then(
      (mod) => mod.CommandPalette
    ),
  { ssr: false }
);

interface PublicChromeContextValue {
  openCommandPalette: (mode?: "search" | "terminal") => void;
}

const PublicChromeContext =
  React.createContext<PublicChromeContextValue | null>(null);

function isEditableElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) {
    return false;
  }
  const tagName = target.tagName;
  if (
    tagName === "INPUT" ||
    tagName === "TEXTAREA" ||
    tagName === "SELECT"
  ) {
    return true;
  }
  return target.isContentEditable;
}

export function PublicChromeShell({
  data,
  children,
}: {
  data: ChromeData;
  children: React.ReactNode;
}) {
  const [paletteOpen, setPaletteOpen] = React.useState(false);
  const [paletteMounted, setPaletteMounted] = React.useState(false);
  const [paletteMode, setPaletteMode] = React.useState<"search" | "terminal">(
    "search"
  );

  const openCommandPalette = React.useCallback(
    (mode: "search" | "terminal" = "search") => {
      setPaletteMounted(true);
      setPaletteMode(mode);
      setPaletteOpen(true);
    },
    []
  );

  React.useEffect(() => {
    function handleGlobalKeyDown(event: KeyboardEvent) {
      if (event.defaultPrevented || event.isComposing) return;
      const key = event.key.toLowerCase();

      if ((event.metaKey || event.ctrlKey) && key === "k" && !event.altKey) {
        if (isEditableElement(event.target) && !paletteOpen) {
          return;
        }
        event.preventDefault();
        setPaletteMounted(true);
        setPaletteMode("search");
        setPaletteOpen((prev) => !prev);
        return;
      }

      if (
        event.key === "/" &&
        !event.metaKey &&
        !event.ctrlKey &&
        !event.altKey &&
        !paletteOpen &&
        !isEditableElement(event.target)
      ) {
        event.preventDefault();
        setPaletteMounted(true);
        setPaletteMode("terminal");
        setPaletteOpen(true);
      }
    }

    window.addEventListener("keydown", handleGlobalKeyDown);
    return () => window.removeEventListener("keydown", handleGlobalKeyDown);
  }, [paletteOpen]);

  const contextValue = React.useMemo<PublicChromeContextValue>(
    () => ({ openCommandPalette }),
    [openCommandPalette]
  );

  return (
    <PublicChromeContext.Provider value={contextValue}>
      <div className="flex min-h-screen min-w-0 flex-col bg-canvas text-foreground">
        <a
          data-slot="skip-link"
          href="#main-content"
          className="fixed z-(--z-skip) min-h-11 -translate-y-[200%] rounded-sm bg-foreground px-4 py-2.5 text-[13px] font-semibold text-background no-underline shadow-float transition-transform duration-200 ease-trace focus-visible:translate-y-0 focus-visible:transition-none"
        >
          Skip to content
        </a>

        <PageViewBeacon />
        <InteractiveSurfaceLayer />

        <FloatingPillNav
          identity={data.identity}
          onOpenCommandPalette={openCommandPalette}
          paletteOpen={paletteOpen}
        />

        <div
          id="main-content"
          tabIndex={-1}
          data-slot="app-frame"
          className="grid min-w-0 flex-1 overflow-x-clip pt-(--dock-space-top) print:pt-0"
        >
          <React.Suspense fallback={children}>
            <RouteTransition>{children}</RouteTransition>
          </React.Suspense>
        </div>

        <SiteFooter
          data={data}
          onOpenCommandPalette={openCommandPalette}
        />

        {paletteMounted ? (
          <CommandPalette
            data={data}
            open={paletteOpen}
            mode={paletteMode}
            onOpenChange={setPaletteOpen}
            onModeChange={setPaletteMode}
          />
        ) : null}

        <XrayEasterEgg />
      </div>
    </PublicChromeContext.Provider>
  );
}

export function usePublicChrome(): PublicChromeContextValue {
  const ctx = React.useContext(PublicChromeContext);
  if (!ctx) {
    throw new Error(
      "usePublicChrome must be used within a PublicChromeShell."
    );
  }
  return ctx;
}
