"use client";

import * as React from "react";

type InlineStyles = {
  position: string;
  top: string;
  zIndex: string;
  stackDim: string;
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

    const restore = (card: HTMLElement) => {
      const styles = original.get(card);
      if (!styles) return;
      card.style.position = styles.position;
      card.style.top = styles.top;
      card.style.zIndex = styles.zIndex;
      if (styles.stackDim) {
        card.style.setProperty("--stack-dim", styles.stackDim);
      } else {
        card.style.removeProperty("--stack-dim");
      }
      original.delete(card);
    };

    const update = () => {
      frame = 0;
      const motionAllowed =
        window.matchMedia("(min-width: 768px)").matches &&
        !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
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
            stackDim: card.style.getPropertyValue("--stack-dim"),
          });
        }
        card.style.position = "sticky";
        card.style.top = `calc(var(--dock-space-top) + ${Math.min(index, 4) * stepPx}px)`;
        card.style.zIndex = String(index + 1);
      });

      cards.forEach((card) => {
        const top = Number.parseFloat(window.getComputedStyle(card).top) || 0;
        const rect = card.getBoundingClientRect();
        const progress = Math.max(
          0,
          Math.min(1, (top - rect.top) / Math.max(rect.height, 1))
        );
        card.style.setProperty("--stack-dim", `${Math.round(progress * 12)}%`);
      });
    };

    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    const observer = new MutationObserver(schedule);
    observer.observe(root, { childList: true, subtree: true });
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    schedule();

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (frame) window.cancelAnimationFrame(frame);
      for (const card of original.keys()) restore(card);
    };
  }, [stepPx]);

  return rootRef;
}
