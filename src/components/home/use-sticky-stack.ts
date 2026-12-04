"use client";

import * as React from "react";

type InlineStyles = {
  position: string;
  top: string;
  zIndex: string;
};

export function useStickyStackDeck<T extends HTMLElement>(stepPx = 14) {
  const rootRef = React.useRef<T>(null);

  React.useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    for (
      let ancestor = root.parentElement;
      ancestor && ancestor !== document.body;
      ancestor = ancestor.parentElement
    ) {
      const overflowY = window.getComputedStyle(ancestor).overflowY;
      if (["auto", "scroll", "hidden"].includes(overflowY)) return;
    }

    const original = new Map<HTMLElement, InlineStyles>();
    let cards: HTMLElement[] = [];
    let frame = 0;
    const desktop = window.matchMedia("(min-width: 1024px)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    const restore = (card: HTMLElement) => {
      const styles = original.get(card);
      if (!styles) return;
      card.style.position = styles.position;
      card.style.top = styles.top;
      card.style.zIndex = styles.zIndex;
      original.delete(card);
    };

    const update = () => {
      frame = 0;
      const motionAllowed = desktop.matches && !reducedMotion.matches;
      if (!motionAllowed) {
        for (const card of cards) restore(card);
        cards = [];
        return;
      }

      const nextCards = Array.from(
        root.querySelectorAll<HTMLElement>("[data-sticky-stack-card]")
      );
      for (const card of cards) {
        if (!nextCards.includes(card)) restore(card);
      }
      cards = nextCards;

      cards.forEach((card, index) => {
        if (!original.has(card)) {
          original.set(card, {
            position: card.style.position,
            top: card.style.top,
            zIndex: card.style.zIndex,
          });
        }
        card.style.position = "sticky";
        card.style.top = `calc(var(--dock-space-top) + ${Math.min(index, 4) * stepPx}px)`;
        card.style.zIndex = String(index + 1);
      });
    };

    const schedule = () => {
      if (desktop.matches && !frame) frame = window.requestAnimationFrame(update);
    };
    const observer = new MutationObserver(schedule);
    const syncDesktopObservers = () => {
      if (desktop.matches) {
        observer.observe(root, { childList: true, subtree: true });
        window.addEventListener("resize", schedule, { passive: true });
        schedule();
        return;
      }
      observer.disconnect();
      window.removeEventListener("resize", schedule);
      if (frame) {
        window.cancelAnimationFrame(frame);
        frame = 0;
      }
      for (const card of original.keys()) restore(card);
      cards = [];
    };
    syncDesktopObservers();
    desktop.addEventListener("change", syncDesktopObservers);
    reducedMotion.addEventListener("change", schedule);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", schedule);
      desktop.removeEventListener("change", syncDesktopObservers);
      reducedMotion.removeEventListener("change", schedule);
      if (frame) window.cancelAnimationFrame(frame);
      for (const card of original.keys()) restore(card);
    };
  }, [stepPx]);

  return rootRef;
}
