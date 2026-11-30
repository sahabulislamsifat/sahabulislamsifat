"use client";

import * as React from "react";
import { CommandPalette } from "@/components/chrome/command-palette";
import { FloatingPillNav } from "@/components/chrome/floating-pill-nav";
import { PageViewBeacon } from "@/components/chrome/page-view-beacon";
import { SiteFooter } from "@/components/chrome/site-footer";
import type { ChromeData } from "@/lib/chrome-data";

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
  const [paletteMode, setPaletteMode] = React.useState<"search" | "terminal">(
    "search"
  );

  const openCommandPalette = React.useCallback(
    (mode: "search" | "terminal" = "search") => {
      setPaletteMode(mode);
      setPaletteOpen(true);
    },
    []
  );

  React.useEffect(() => {
    function handleGlobalKeyDown(event: KeyboardEvent) {
      const key = event.key.toLowerCase();

      if ((event.metaKey || event.ctrlKey) && key === "k") {
        if (isEditableElement(event.target) && !paletteOpen) {
          return;
        }
        event.preventDefault();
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
      <div className="flex min-h-screen flex-col bg-canvas text-text-primary">
        <PageViewBeacon />

        <FloatingPillNav
          identity={data.identity}
          onOpenCommandPalette={openCommandPalette}
        />

        <div className="flex-1 pt-[74px] print:pt-0">{children}</div>

        <SiteFooter
          data={data}
          onOpenCommandPalette={openCommandPalette}
        />

        <CommandPalette
          data={data}
          open={paletteOpen}
          mode={paletteMode}
          onOpenChange={setPaletteOpen}
          onModeChange={setPaletteMode}
        />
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
