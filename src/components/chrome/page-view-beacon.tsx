"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { detectTrackDevice, normalizeTrackPath } from "@/lib/telemetry";

export function PageViewBeacon() {
  const pathname = usePathname();
  const lastTrackedPathRef = React.useRef<string | null>(null);

  React.useEffect(() => {
    const cleanPath = normalizeTrackPath(pathname);
    if (!cleanPath || lastTrackedPathRef.current === cleanPath) {
      return;
    }
    lastTrackedPathRef.current = cleanPath;

    const payload = JSON.stringify({
      path: cleanPath,
      referrer: document.referrer || null,
      device: detectTrackDevice(window.innerWidth, navigator.userAgent),
    });

    if (typeof navigator.sendBeacon === "function") {
      const blob = new Blob([payload], { type: "application/json" });
      const queued = navigator.sendBeacon("/api/track", blob);
      if (queued) {
        return;
      }
    }

    void fetch("/api/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: payload,
      keepalive: true,
      credentials: "omit",
    }).catch(() => {
      // Telemetry failures remain silent to visitors
    });
  }, [pathname]);

  return null;
}
