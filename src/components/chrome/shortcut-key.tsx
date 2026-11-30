"use client";

import * as React from "react";

const noopSubscribe = () => () => {};

function isApplePlatform(): boolean {
  if (typeof navigator === "undefined") {
    return true;
  }
  const platform =
    (navigator as Navigator & { userAgentData?: { platform?: string } })
      .userAgentData?.platform ??
    navigator.platform ??
    navigator.userAgent;
  return /mac|iphone|ipad|ipod/i.test(platform);
}

function getClientShortcutLabel(): string {
  return isApplePlatform() ? "⌘K" : "Ctrl K";
}

function getServerShortcutLabel(): string {
  return "⌘K";
}

/** Hydration-safe OS shortcut badge returning ⌘K on Apple and Ctrl K elsewhere. */
export function useCommandShortcutLabel(): string {
  return React.useSyncExternalStore(
    noopSubscribe,
    getClientShortcutLabel,
    getServerShortcutLabel
  );
}
