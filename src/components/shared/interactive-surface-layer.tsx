"use client";

import * as React from "react";

const SURFACE_SELECTOR = "[data-interactive-surface], [data-spotlight]";

export function InteractiveSurfaceLayer() {
  React.useEffect(() => {
    const pointerSurface = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!pointerSurface.matches || reducedMotion.matches) return;
    let frame = 0;
    let latestPoint: { target: EventTarget | null; x: number; y: number } | null = null;

    const updateSpotlight = () => {
      frame = 0;
      const point = latestPoint;
      if (!point || !pointerSurface.matches || reducedMotion.matches) return;
      let target =
        point.target instanceof Element
          ? point.target.closest<HTMLElement>(SURFACE_SELECTOR)
          : null;
      while (target) {
        if (
          !target.hasAttribute("data-reveal") ||
          target.hasAttribute("data-spotlight")
        ) {
          const rect = target.getBoundingClientRect();
          if (rect.width && rect.height) {
            const x = Math.min(
              100,
              Math.max(0, ((point.x - rect.left) / rect.width) * 100)
            );
            const y = Math.min(
              100,
              Math.max(0, ((point.y - rect.top) / rect.height) * 100)
            );
            target.style.setProperty("--mx", `${x.toFixed(1)}%`);
            target.style.setProperty("--my", `${y.toFixed(1)}%`);
          }
        }
        target =
          target.parentElement?.closest<HTMLElement>(SURFACE_SELECTOR) ?? null;
      }
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (
        !pointerSurface.matches ||
        reducedMotion.matches ||
        event.pointerType !== "mouse"
      ) {
        return;
      }
      latestPoint = { target: event.target, x: event.clientX, y: event.clientY };
      if (!frame) frame = window.requestAnimationFrame(updateSpotlight);
    };

    document.addEventListener("pointermove", handlePointerMove, {
      passive: true,
    });
    return () => {
      document.removeEventListener("pointermove", handlePointerMove);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return null;
}
