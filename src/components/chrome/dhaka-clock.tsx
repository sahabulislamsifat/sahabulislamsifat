"use client";

import * as React from "react";
import { useLocale } from "@/components/providers/locale-provider";
import { cn } from "@/lib/utils";

const DHAKA_TIME_FORMATTER = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Dhaka",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: false,
});

function formatDhakaTime(): string {
  return `${DHAKA_TIME_FORMATTER.format(new Date())} GMT+6`;
}

let cachedTimeLabel = "--:--:-- GMT+6";
const clockListeners = new Set<() => void>();
let intervalId: number | null = null;

function notifyClockTick(): void {
  const next = formatDhakaTime();
  if (next !== cachedTimeLabel) {
    cachedTimeLabel = next;
    for (const listener of clockListeners) {
      listener();
    }
  }
}

function subscribeClock(callback: () => void): () => void {
  clockListeners.add(callback);
  if (typeof window !== "undefined" && intervalId === null) {
    cachedTimeLabel = formatDhakaTime();
    intervalId = window.setInterval(notifyClockTick, 1000);
  }
  return () => {
    clockListeners.delete(callback);
    if (clockListeners.size === 0 && intervalId !== null) {
      window.clearInterval(intervalId);
      intervalId = null;
    }
  };
}

function getClientClockSnapshot(): string {
  cachedTimeLabel = formatDhakaTime();
  return cachedTimeLabel;
}

function getServerClockSnapshot(): string {
  return "--:--:-- GMT+6";
}

export function DhakaClock({ className }: { className?: string }) {
  const { messages } = useLocale();
  const label = React.useSyncExternalStore(
    subscribeClock,
    getClientClockSnapshot,
    getServerClockSnapshot
  );

  return (
    <time
      dateTime={label}
      className={cn("font-mono text-xs tabular-nums text-text-muted", className)}
    >
      {messages.chrome.dhakaCity} · {label}
    </time>
  );
}
