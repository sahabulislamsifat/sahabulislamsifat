"use client";

import * as React from "react";
import { usePathname, useSearchParams } from "next/navigation";

export function RouteProgressBar() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const routeKey = `${pathname}?${searchParams.toString()}`;
  const previousRoute = React.useRef(routeKey);
  const active = React.useRef(false);
  const interval = React.useRef<number | null>(null);
  const timeout = React.useRef<number | null>(null);
  const [visible, setVisible] = React.useState(false);
  const [progress, setProgress] = React.useState(0);

  const clearTimers = React.useCallback(() => {
    if (interval.current !== null) window.clearInterval(interval.current);
    if (timeout.current !== null) window.clearTimeout(timeout.current);
    interval.current = null;
    timeout.current = null;
  }, []);

  const finish = React.useCallback(() => {
    if (!active.current) return;
    if (interval.current !== null) window.clearInterval(interval.current);
    interval.current = null;
    if (timeout.current !== null) window.clearTimeout(timeout.current);
    setProgress(100);
    timeout.current = window.setTimeout(() => {
      active.current = false;
      setVisible(false);
      setProgress(0);
      timeout.current = null;
    }, 240);
  }, []);

  const start = React.useCallback(() => {
    clearTimers();
    active.current = true;
    setVisible(true);
    setProgress(8);
    interval.current = window.setInterval(() => {
      setProgress((current) => Math.min(92, current + Math.max(1, (92 - current) * 0.12)));
    }, 160);
    timeout.current = window.setTimeout(finish, 12_000);
  }, [clearTimers, finish]);

  React.useEffect(() => {
    function handleDocumentClick(event: MouseEvent) {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey ||
        !(event.target instanceof Element)
      ) {
        return;
      }

      const anchor = event.target.closest<HTMLAnchorElement>("a[href]");
      if (!anchor || anchor.target || anchor.hasAttribute("download")) return;

      const target = new URL(anchor.href, window.location.href);
      if (
        target.origin !== window.location.origin ||
        (target.pathname === window.location.pathname &&
          target.search === window.location.search)
      ) {
        return;
      }

      start();
    }

    document.addEventListener("click", handleDocumentClick, true);
    return () => document.removeEventListener("click", handleDocumentClick, true);
  }, [start]);

  React.useEffect(() => {
    if (previousRoute.current === routeKey) return;
    previousRoute.current = routeKey;
    finish();
  }, [finish, routeKey]);

  React.useEffect(() => clearTimers, [clearTimers]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-[70] h-0.5"
      style={{ opacity: visible ? 1 : 0, transition: "opacity 220ms linear" }}
    >
      <div
        className="h-full bg-primary"
        style={{
          width: `${progress}%`,
          transition: "width 160ms ease-out",
        }}
      />
    </div>
  );
}
